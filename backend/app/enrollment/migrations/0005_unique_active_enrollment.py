# Generated migration
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("enrollment", "0004_alter_enrollment_group_alter_enrollment_student"),
    ]

    operations = [
        migrations.AddConstraint(
            model_name="enrollment",
            constraint=models.UniqueConstraint(
                fields=["student", "group"],
                condition=models.Q(is_active=True),
                name="unique_active_enrollment_per_student_group",
            ),
        ),
    ]
