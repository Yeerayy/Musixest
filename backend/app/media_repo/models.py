import boto3
import os

from django.conf import settings
from django.db import models

from app.utils.enum import ResourceType
from app.groups.models import AcademicGroup


class Resource(models.Model):
    title = models.CharField("Título", max_length=50)
    file_type = models.CharField(
        "Tipo de arquivo",
        max_length=1,
        choices=ResourceType.choices,
        null=False,
        blank=False,
    )

    s3_key = models.TextField(unique=True)
    upload_date = models.DateTimeField("Data de subida", auto_now_add=True)
    group = models.ForeignKey(
        AcademicGroup,
        on_delete=models.CASCADE,
        related_name="resources",
        verbose_name="Grupo de pertenza",
    )

    is_active = models.BooleanField("Bucket activo", default=True)

    class Meta:
        verbose_name = "Recurso"
        verbose_name_plural = "Recursos"

    def generate_presigned_url(self, expires_in=300, internal=False):
        endpoint = (
            settings.AWS_INTERNAL_ENDPOINT_URL
            if internal
            else settings.AWS_ENDPOINT_URL
        )
        s3_client = boto3.client(
            "s3",
            endpoint_url=settings.AWS_ENDPOINT_URL,
            aws_access_key_id=settings.AWS_ACCESS_KEY,
            aws_secret_access_key=settings.AWS_SECRET_KEY,
            region_name="eu-west-1",
            config=boto3.session.Config(signature_version="s3v4"),
        )

        bucket_name = os.environ.get("S3_BUCKET_NAME", "musixest-materials")

        try:
            params = {"Bucket": bucket_name, "Key": self.s3_key}
            if self.file_type == "M":
                params["ResponseContentType"] = "audio/mpeg"

            url = s3_client.generate_presigned_url(
                "get_object",
                Params=params,
                ExpiresIn=expires_in,
            )
            return url
        except Exception:
            return None

    def __str__(self):
        return f"{self.title} ({self.get_type_display()})"
