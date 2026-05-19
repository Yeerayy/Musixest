import boto3
from django.conf import settings

MAGIC_BYTES = {
    "P": b"%PDF",
    "M": b"\xff\xfb",
}

MP3_MAGIC = (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2", b"ID3")


def validate_s3_file_content(s3_key: str, file_type: str) -> bool:
    """
    Descarga os primeros 16 bytes do arquivo e comproba os magic bytes.
    Lanza ValueError se non coinciden.
    """
    s3_client = boto3.client(
        "s3",
        endpoint_url=settings.AWS_INTERNAL_ENDPOINT_URL,
        aws_access_key_id=settings.AWS_ACCESS_KEY,
        aws_secret_access_key=settings.AWS_SECRET_KEY,
        config=boto3.session.Config(signature_version="s3v4"),
    )

    response = s3_client.get_object(
        Bucket=settings.S3_BUCKET_NAME,
        Key=s3_key,
        Range="bytes=0-15",
    )
    header = response["Body"].read()

    if file_type == "P":
        if not header.startswith(b"%PDF"):
            raise ValueError("O arquivo non é un PDF lexítimo.")

    elif file_type == "M":
        if not any(header.startswith(magic) for magic in MP3_MAGIC):
            raise ValueError("O arquivo non é un MP3 lexítimo.")

    else:
        raise ValueError(f"Tipo de arquivo descoñecido: {file_type}")
