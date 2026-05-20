import random

from faker import Faker

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


from app.utils.enum import Role, InstrumentType
from app.groups.models import AcademicGroup
from app.organization.models import Organization
from app.instruments.models import Instrument
from app.enrollment.models import Enrollment

INSTRUMENTOS = [
    "Violín",
    "Piano",
    "Guitarra Eléctrica",
    "Clarinete",
    "Saxo Alto",
    "Violoncello",
    "Batería",
]
AULAS = [
    "Aula 101 (Teoría)",
    "Cabina 1",
    "Auditorio",
    "Aula de Percusión",
    "Sala de Ensaio",
]
MATERIAS = [
    "Linguaxe Musical",
    "Harmonía",
    "Coro",
    "Banda",
    "Combo de Jazz",
    "Instrumento Individual",
]

User = get_user_model()


class Command(BaseCommand):
    help = "Xera Grupos con usuarios engadidos aleatorios"

    def handle(self, *args, **kwargs):
        fake = Faker(["es_ES"])
        total = random.randint(5, 7)

        """ ORGANIZACIÓNS """
        self.stdout.write(
            self.style.SUCCESS(f"--- Iniciando Seed de Organizacións ---")
        )

        try:
            organization1, _ = Organization.objects.get_or_create(
                name="Escola de Música de Ordes",
                defaults={
                    "address": "Rúa dos Mollaos Nº2",
                    "phone": "981412789",
                    "email": "ordes@escola.es",
                },
            )
            organization2, _ = Organization.objects.get_or_create(
                name="Escola de Música de Arca",
                defaults={
                    "address": "Rúa dos Secos Nº1",
                    "phone": "981757281",
                    "email": "arca@escola.gal",
                },
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Erro na creación de organizacións: {e}")
            )

        """ INSTRUMENTOS """

        for i in range(total):
            try:
                Instrument.objects.get_or_create(
                    name=random.choice(INSTRUMENTOS),
                    defaults={
                        "description": f"Descripción xenérica número {i + random.randint(1, 100)}",
                        "family": random.choice(InstrumentType.values),
                    },
                )

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Erro no instrumento {i}: {e}"))

        """ USUARIOS """
        self.stdout.write(self.style.SUCCESS(f"--- Iniciando Seed de Usuarios ---"))

        if not User.objects.filter(email="admin@admin.com").exists():
            User.objects.create_superuser(
                email="admin@admin.com",
                password="admin",
                first_name="admin",
                last_name="adminyo",
                role=Role.ADMIN,
            )
            self.stdout.write(
                self.style.SUCCESS("✅ Admin principal creado (admin@admin.com)")
            )

        for i in range(total):
            try:
                if i < 2:
                    role = Role.TEACHER
                else:
                    role = Role.STUDENT

                email = fake.unique.email()
                instruments = list(Instrument.objects.all())

                User.objects.create_user(
                    email=email,
                    password="abc123.",
                    first_name=fake.first_name(),
                    last_name=fake.last_name(),
                    role=role,
                    alias=fake.user_name(),
                    dark_mode=random.choice([True, False]),
                    instrument=random.choice(instruments),
                    organization=random.choice([organization1, organization2]),
                )

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Erro no usuario {i}: {e}"))

        """ GRUPOS """
        self.stdout.write(self.style.SUCCESS(f"--- Iniciando Seed de Grupos ---"))

        # Estudiantes e profesores
        students = list(User.objects.filter(role=Role.STUDENT))
        teachers = list(User.objects.filter(role=Role.TEACHER))

        for i in range(total):
            # Horario
            dias = ["Luns", "Martes", "Mércores", "Xoves", "Venres"]
            hora = random.randint(16, 20)
            minutos = random.choice(["00", "30"])
            horario_realista = f"{random.choice(dias)} ás {hora}:{minutos}"

            try:
                group, _ = AcademicGroup.objects.get_or_create(
                    name=fake.catch_phrase(),
                    teacher=random.choice(teachers),
                    subject=random.choice(MATERIAS),
                    classroom=random.choice(AULAS),
                    schedule=horario_realista,
                    is_active=random.choice([True, False]),
                    organization=random.choice([organization1, organization2]),
                )

                num_alumnos = min(len(students), random.randint(2, 5))
                alumnos_seleccionados = random.sample(students, num_alumnos)

                for student in alumnos_seleccionados:
                    Enrollment.objects.get_or_create(
                        student=student,
                        group=group,
                        defaults={"is_active": True},
                    )

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Erro no grupo {i}: {e}"))

        self.stdout.write(self.style.SUCCESS(f"--- Seed finalizado ---"))
