import boto3
import uuid
import os

from django.conf import settings
from django.utils.translation import gettext_lazy as _

from rest_framework.views import APIView, Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from app.utils.enum import ALLOWED_MIME_TYPES


# Create your views here.
class GeneratePresignedUrlAPIView(APIView):
    """
    Xera unha URL preasinada para que o Frontend uploadee directamente
    os materiais a SeaweedFS sen saturar a memoria RAM do VPS.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        file_name = request.data.get("file_name")
        content_type = request.data.get("content_type")
        group_id = request.data.get("group_id")

        if not file_name or not content_type or not group_id:
            return Response(
                {
                    "error": _(
                        "Faltan parámetros obrigatorios (file_name, content_type, group_id)."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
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
