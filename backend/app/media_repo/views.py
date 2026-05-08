import boto3

from rest_framework.views import APIView, Response
from rest_framework.permissions import IsAuthenticated

#
from musixest.settings import development

# Create your views here.
# TODO: Eliminar esto
from drf_spectacular.utils import extend_schema


@extend_schema(exclude=True)
class GeneratePresignedUrlAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        file_name = request.data.get("file_name")
        content_type = request.data.get("content_type")

        s3_client = boto3.client(
            "s3",
            endpoint_url=development.AWS_ENDPOINT_URL,
            aws_access_key_id=development.AWS_ACCESS_KEY,
            aws_secret_access_key=development.AWS_SECRET_KEY,
            region_name="us-east-1",
        )

        unique_key = f"materiais/prof_{request.user.id}/{file_name}"

        presigned_url = s3_client.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": "musixest-materiais",
                "Key": unique_key,
                "ContentType": content_type,
            },
            ExpiresIn=300,
        )

        return Response({"upload_url": presigned_url, "file_key": unique_key})
