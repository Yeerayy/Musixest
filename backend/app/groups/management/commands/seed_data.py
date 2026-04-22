from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

#
from faker import Faker

import random

#
from ...models import AcademicGroup


#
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

        """ USUARIOS """
        self.stdout.write(self.style.SUCCESS(f"--- Iniciando Seed de Usuarios ---"))

        if not User.objects.filter(email="admin@admin.com").exists():
            User.objects.create_superuser(
                email="admin@admin.com",
                password="admin",
                first_name="admin",
                last_name="adminyo",
                role="ADMIN",
            )
            self.stdout.write(
                self.style.SUCCESS("✅ Admin principal creado (admin@admin.com)")
            )

        for i in range(total):
            try:
                if i < 2:
                    role = User.TEACHER
                else:
                    role = User.STUDENT

                email = fake.unique.email()

                user = User.objects.create_user(
                    email=email,
                    password="abc123.",
                    first_name=fake.first_name(),
                    last_name=fake.last_name(),
                    role=role,
                    alias=fake.user_name(),
                    dark_mode=random.choice([True, False]),
                )

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Erro no usuario {i}: {e}"))

        """ GRUPOS """
        self.stdout.write(self.style.SUCCESS(f"--- Iniciando Seed de Grupos ---"))

        # Estudiantes e profesores
        students = list(User.objects.filter(role=User.STUDENT))
        teachers = list(User.objects.filter(role=User.TEACHER))

        for i in range(total):
            # Horario
            dias = ["Luns", "Martes", "Mércores", "Xoves", "Venres"]
            hora = random.randint(16, 20)
            minutos = random.choice(["00", "30"])
            horario_realista = f"{random.choice(dias)} ás {hora}:{minutos}"

            try:
                group = AcademicGroup.objects.create(
                    name=fake.catch_phrase(),
                    teacher=random.choice(teachers),
                    subject=random.choice(MATERIAS),
                    classroom=random.choice(AULAS),
                    schedule=horario_realista,
                    is_active=random.choice([True, False]),
                )

                num_alumnos = min(len(students), random.randint(2, 5))
                alumnos_seleccionados = random.sample(students, num_alumnos)

                group.students.set(alumnos_seleccionados)

            except Exception as e:
                self.stdout.write(self.style.ERROR(f"Erro no grupo {i}: {e}"))

        self.stdout.write(self.style.SUCCESS(f"--- Seed finalizado ---"))
