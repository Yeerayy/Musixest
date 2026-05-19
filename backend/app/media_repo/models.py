import boto3
import os

from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _

from app.utils.enum import ResourceType
from app.groups.models import AcademicGroup


# Create your models here.
class Resource(models.Model):
    """Model definition for Resource."""

    title = models.CharField(_("Título"), max_length=50)
    file_type = models.CharField(
        _("Tipo de arquivo"),
        max_length=1,
        choices=ResourceType.choices,
        null=False,
        blank=False,
    )

    s3_key = models.TextField(unique=True)
    upload_date = models.DateTimeField(_("Data de subida"), auto_now_add=True)
    group = models.ForeignKey(
        AcademicGroup,
        on_delete=models.CASCADE,
        related_name="resources",
        verbose_name=_("Grupo de pertenza"),
    )

    is_active = models.BooleanField(_("Bucket activo"), default=True)

    class Meta:
        """Meta definition for Resource."""

        verbose_name = _("Recurso")
        verbose_name_plural = _("Recursos")

    def generate_presigned_url(self, expires_in=300):
        """
        Xera unha URL asinada e efémera (por defecto 5 minutos) directamente dende o contedor sw-s3.
        """
        s3_client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY,
            aws_secret_access_key=settings.AWS_SECRET_KEY,
            endpoint_url=settings.AWS_ENDPOINT_URL,
            config=boto3.session.Config(signature_version="s3v4"),
        )

        bucket_name = os.environ.get("S3_BUCKET_NAME", "musixest-materials")

        try:
            url = s3_client.generate_presigned_url(
                "get_object",
                Params={"Bucket": bucket_name, "Key": self.s3_key},
                ExpiresIn=expires_in,
            )
            return url
        except Exception as e:
            # TODO: Integrar un sistema de logs en produción
            return None

    def __str__(self):
        return f"{self.title} ({self.get_type_display()})"
