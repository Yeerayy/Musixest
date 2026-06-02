import boto3
import uuid
import os
import requests

from django.conf import settings
from django.shortcuts import get_object_or_404

from drf_spectacular.utils import extend_schema

from rest_framework.views import APIView, Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers, status

from app.utils.enum import ALLOWED_MIME_TYPES, Role
from app.groups.models import AcademicGroup
from app.media_repo.models import Resource


class StreamResourceAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, resource_id):
        resource = get_object_or_404(Resource, pk=resource_id, is_active=True)

        user = request.user
        group = resource.group
        if user.role == Role.ADMIN:
            if group.organization != user.organization:
                return Response(status=status.HTTP_403_FORBIDDEN)
        elif user.role not in [Role.TEACHER]:
            if not group.enrollments.filter(student=user).exists():
                return Response(status=status.HTTP_403_FORBIDDEN)

        presigned_url = resource.generate_presigned_url(expires_in=60, internal=True)
        if not presigned_url:
            return Response(status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        s3_response = requests.get(presigned_url, stream=True)

        content_type = "audio/mpeg" if resource.file_type == "M" else "application/pdf"

        from django.http import StreamingHttpResponse

        response = StreamingHttpResponse(
            s3_response.iter_content(chunk_size=8192),
            content_type=content_type,
            status=s3_response.status_code,
        )
        response["Content-Length"] = s3_response.headers.get("Content-Length", "")
        response["Accept-Ranges"] = "bytes"
        return response


class PresignedUrlRequestSerializer(serializers.Serializer):
    file_name = serializers.CharField()
    content_type = serializers.CharField()
    group_id = serializers.UUIDField()


class PresignedUrlResponseSerializer(serializers.Serializer):
    upload_url = serializers.CharField()
    s3_key = serializers.CharField()


@extend_schema(
    request=PresignedUrlRequestSerializer,
    responses={200: PresignedUrlResponseSerializer},
)
class GeneratePresignedUrlAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_authorized_group(self, user, group_id):
        group = get_object_or_404(AcademicGroup, pk=group_id, is_active=True)

        if user.role == Role.ADMIN:
            if group.organization != user.organization:
                return None
        elif user.role == Role.TEACHER:
            if group.teacher_id != user.id:
                return None
        else:
            return None

        return group

    def post(self, request):
        serializer = PresignedUrlRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        file_name = serializer.validated_data["file_name"]
        content_type = serializer.validated_data["content_type"]
        group_id = serializer.validated_data["group_id"]

        group = self._get_authorized_group(request.user, group_id)
        if group is None:
            return Response(
                {"error": "Non tes permiso para subir arquivos a este grupo."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if content_type not in ALLOWED_MIME_TYPES:
            return Response(
                {"error": f"Tipo de arquivo non permitido: {content_type}"},
                status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            )

        extension = os.path.splitext(file_name)[1].lower()
        if extension not in ALLOWED_MIME_TYPES[content_type]:
            return Response(
                {
                    "error": f"A extensión '{extension}' non corresponde co tipo '{content_type}'"
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        s3_client = boto3.client(
            "s3",
            endpoint_url=settings.AWS_ENDPOINT_URL,
            aws_access_key_id=settings.AWS_ACCESS_KEY,
            aws_secret_access_key=settings.AWS_SECRET_KEY,
            config=boto3.session.Config(signature_version="s3v4"),
        )

        file_extension = os.path.splitext(file_name)[1]
        unique_key = f"materials/group_{group_id}/{uuid.uuid4()}{file_extension}"

        try:
            presigned_url = s3_client.generate_presigned_url(
                "put_object",
                Params={
                    "Bucket": settings.S3_BUCKET_NAME,
                    "Key": unique_key,
                    "ContentType": content_type,
                },
                ExpiresIn=300,
            )
            return Response(
                {"upload_url": presigned_url, "s3_key": unique_key},
                status=status.HTTP_200_OK,
            )

        except Exception as e:
            return Response(
                {"error": f"Imposible xerar URL de subida: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
