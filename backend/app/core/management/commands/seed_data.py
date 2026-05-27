import random
from datetime import date, time, timedelta

from faker import Faker

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from app.utils.enum import Role, InstrumentType, AttendanceType
from app.groups.models import AcademicGroup, GroupSchedule, WeekDay
from app.organization.models import Organization
from app.instruments.models import Instrument
from app.enrollment.models import Enrollment
from app.academic_year.models import AcademicYear
from app.attendance.models import Attendance

INSTRUMENTOS = [
    ("Violín", InstrumentType.STRING),
    ("Viola", InstrumentType.STRING),
    ("Violoncello", InstrumentType.STRING),
    ("Contrabaixo", InstrumentType.STRING),
    ("Guitarra Clásica", InstrumentType.STRING),
    ("Guitarra Eléctrica", InstrumentType.STRING),
    ("Piano", InstrumentType.KEYBOARD),
    ("Órgano", InstrumentType.KEYBOARD),
    ("Acordeón", InstrumentType.KEYBOARD),
    ("Frauta Travesa", InstrumentType.WOODWIND),
    ("Frauta de Pico", InstrumentType.WOODWIND),
    ("Clarinete", InstrumentType.WOODWIND),
    ("Saxo Alto", InstrumentType.WOODWIND),
    ("Saxo Tenor", InstrumentType.WOODWIND),
    ("Oboe", InstrumentType.WOODWIND),
    ("Fagot", InstrumentType.WOODWIND),
    ("Trompeta", InstrumentType.BRASS),
    ("Trombón", InstrumentType.BRASS),
    ("Tuba", InstrumentType.BRASS),
    ("Trompa", InstrumentType.BRASS),
    ("Batería", InstrumentType.PERCUSSION),
    ("Percusión Clásica", InstrumentType.PERCUSSION),
    ("Marimba", InstrumentType.PERCUSSION),
    ("Voz", InstrumentType.VOICE),
]

AULAS = [
    "Aula 101 (Teoría)",
    "Aula 102 (Grupo)",
    "Cabina 1",
    "Cabina 2",
    "Cabina 3",
    "Auditorio",
    "Aula de Percusión",
    "Sala de Ensaio A",
    "Sala de Ensaio B",
]

MATERIAS = [
    "Linguaxe Musical",
    "Harmonía e Contrapunto",
    "Historia da Música",
    "Coro",
    "Banda Sinfónica",
    "Combo de Jazz",
    "Instrumento Individual",
    "Música de Cámara",
    "Informática Musical",
]

DIAS = ["Luns", "Martes", "Mércores", "Xoves", "Venres"]

User = get_user_model()


def random_schedule():
    dia1 = random.choice(DIAS)
    dia2 = random.choice([d for d in DIAS if d != dia1])
    hora = random.randint(16, 20)
    minutos = random.choice(["00", "30"])
    return f"{dia1} e {dia2} ás {hora}:{minutos}"


def dates_in_range(start: date, end: date, weekday: int, every_n=1):
    """Devuelve todas las fechas en [start, end] que caen en `weekday` (0=lun)."""
    result = []
    d = start
    while d.weekday() != weekday:
        d += timedelta(days=1)
    week = 0
    while d <= end:
        if week % every_n == 0:
            result.append(d)
        d += timedelta(weeks=1)
        week += 1
    return result


class Command(BaseCommand):
    help = "Poboa a base de datos con datos de demostración realistas"

    def handle(self, *args, **kwargs):
        fake = Faker(["es_ES"])
        fake.seed_instance(42)

        # ── ORGANIZACIÓNS ────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Organizacións ──"))

        org1, _ = Organization.objects.get_or_create(
            name="Escola de Música de Ordes",
            defaults={
                "address": "Rúa dos Mollaos Nº2",
                "phone": "981412789",
                "email": "ordes@escola.gal",
            },
        )
        org2, _ = Organization.objects.get_or_create(
            name="Escola de Música de Arca",
            defaults={
                "address": "Rúa dos Secos Nº1",
                "phone": "981757281",
                "email": "arca@escola.gal",
            },
        )
        orgs = [org1, org2]
        self.stdout.write(self.style.SUCCESS("  ✅ 2 organizacións"))

        # ── CURSOS ACADÉMICOS ─────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Cursos académicos ──"))

        academic_years = {}
        for org in orgs:
            ay, _ = AcademicYear.objects.get_or_create(
                organization=org,
                start_year=2025,
                end_year=2026,
                defaults={
                    "start_date": date(2025, 9, 8),
                    "end_date": date(2026, 6, 20),
                    "is_active": True,
                },
            )
            academic_years[org.pk] = ay

        self.stdout.write(self.style.SUCCESS("  ✅ 2 cursos académicos (2025-2026)"))

        # ── INSTRUMENTOS ──────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Instrumentos ──"))

        # Diccionario para separar los instrumentos por escuela
        instruments_by_org = {org1.pk: [], org2.pk: []}
        total_instruments = 0

        for org in orgs:
            for name, family in INSTRUMENTOS:
                inst, _ = Instrument.objects.get_or_create(
                    name=name,
                    organization=org,  # <--- Atamos el instrumento a la escuela
                    defaults={
                        "description": f"Instrumento de {family.label.lower()} utilizado na escola.",
                        "family": family,
                        "is_active": True,
                    },
                )
                instruments_by_org[org.pk].append(inst)
                total_instruments += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"  ✅ {total_instruments} instrumentos ({len(INSTRUMENTOS)} por escola)"
            )
        )

        # ── USUARIOS ──────────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Usuarios ──"))

        # Admin por organización
        admin_accounts = [
            ("admin.ordes@musixest.app", "Administrador", "Ordes", org1),
            ("admin.arca@musixest.app", "Administrador", "Arca", org2),
        ]
        for email, first, last, org in admin_accounts:
            if not User.objects.filter(email=email).exists():
                User.objects.create_superuser(
                    email=email,
                    password="Changeme123.",
                    first_name=first,
                    last_name=last,
                    role=Role.ADMIN,
                    organization=org,
                )
        # Admin global de desarrollo
        if not User.objects.filter(email="admin@admin.com").exists():
            User.objects.create_superuser(
                email="admin@admin.com",
                password="admin",
                first_name="Super",
                last_name="Admin",
                role=Role.ADMIN,
                organization=org1,
            )
        self.stdout.write(self.style.SUCCESS("  ✅ 3 admins"))

        # Profesores: 5 por organización = 10 total
        teachers_by_org = {org1.pk: [], org2.pk: []}
        for org in orgs:
            org_instruments = instruments_by_org[org.pk]

            for _ in range(5):
                try:
                    u = User.objects.create_user(
                        email=fake.unique.email(),
                        password="Changeme123.",
                        first_name=fake.first_name(),
                        last_name=fake.last_name(),
                        role=Role.TEACHER,
                        alias=fake.user_name(),
                        dark_mode=random.choice([True, False]),
                        instrument=random.choice(org_instruments),
                        organization=org,
                    )
                    teachers_by_org[org.pk].append(u)
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"    Erro profesor: {e}"))
        self.stdout.write(self.style.SUCCESS(f"  ✅ 10 profesores"))

        # Alumnos: 20 por organización = 40 total
        students_by_org = {org1.pk: [], org2.pk: []}
        for org in orgs:
            org_instruments = instruments_by_org[org.pk]

            for _ in range(20):
                try:
                    u = User.objects.create_user(
                        email=fake.unique.email(),
                        password="Changeme123.",
                        first_name=fake.first_name(),
                        last_name=fake.last_name(),
                        role=Role.STUDENT,
                        alias=fake.user_name(),
                        dark_mode=random.choice([True, False]),
                        instrument=random.choice(org_instruments),
                        organization=org,
                    )
                    students_by_org[org.pk].append(u)
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"    Erro alumno: {e}"))
        self.stdout.write(self.style.SUCCESS(f"  ✅ 40 alumnos"))

        # ── GRUPOS ────────────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Grupos ──"))

        groups_by_org = {org1.pk: [], org2.pk: []}
        for org in orgs:
            teachers = teachers_by_org[org.pk]
            if not teachers:
                continue
            for i, materia in enumerate(MATERIAS):
                teacher = teachers[i % len(teachers)]
                try:
                    # 1. Quitamos "schedule": random_schedule()
                    group, _ = AcademicGroup.objects.get_or_create(
                        name=f"{materia} — {org.name.split()[-1]}",
                        organization=org,
                        defaults={
                            "teacher": teacher,
                            "subject": materia,
                            "classroom": random.choice(AULAS),
                            "is_active": True,
                        },
                    )

                    # 2. Creamos un par de horarios reales para este grupo
                    GroupSchedule.objects.get_or_create(
                        group=group,
                        weekday=WeekDay.MONDAY,
                        start_time=time(16, 0),
                        end_time=time(17, 0),
                    )
                    GroupSchedule.objects.get_or_create(
                        group=group,
                        weekday=WeekDay.WEDNESDAY,
                        start_time=time(16, 0),
                        end_time=time(17, 0),
                    )

                    groups_by_org[org.pk].append(group)
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f"    Erro grupo: {e}"))

        total_groups = sum(len(v) for v in groups_by_org.values())
        self.stdout.write(self.style.SUCCESS(f"  ✅ {total_groups} grupos"))

        # ── MATRÍCULAS ────────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Matrículas ──"))

        total_enrollments = 0
        for org in orgs:
            students = students_by_org[org.pk]
            groups = groups_by_org[org.pk]
            for group in groups:
                n = min(len(students), random.randint(4, 10))
                for student in random.sample(students, n):
                    _, created = Enrollment.objects.get_or_create(
                        student=student,
                        group=group,
                        defaults={"is_active": True},
                    )
                    if created:
                        total_enrollments += 1

        self.stdout.write(self.style.SUCCESS(f"  ✅ {total_enrollments} matrículas"))

        # ── ASISTENCIA ────────────────────────────────────────────────────
        self.stdout.write(self.style.HTTP_INFO("── Rexistros de asistencia ──"))

        total_attendance = 0
        course_start = date(2025, 9, 8)
        today = date.today()

        # Pesos de asistencia: 80% presente, 12% ausente, 5% tarde, 3% xustificado
        STATUS_WEIGHTS = [
            (AttendanceType.PRESENT, 80),
            (AttendanceType.ABSENT, 12),
            (AttendanceType.LATE, 5),
            (AttendanceType.EXCUSED, 3),
        ]
        statuses, weights = zip(*STATUS_WEIGHTS)

        for org in orgs:
            ay = academic_years[org.pk]
            for group in groups_by_org[org.pk]:
                enrollments = list(
                    Enrollment.objects.filter(group=group, is_active=True)
                )
                if not enrollments:
                    continue

                # Generar fechas de clase (lunes de cada semana del curso hasta hoy)
                class_dates = dates_in_range(
                    course_start, min(today, ay.end_date), weekday=0
                )
                # Limitar a 20 sesiones máximo para no inflar la BD
                class_dates = class_dates[:20]

                for class_date in class_dates:
                    for enrollment in enrollments:
                        status = random.choices(statuses, weights=weights, k=1)[0]
                        notes = ""
                        if status == AttendanceType.EXCUSED:
                            notes = random.choice(
                                [
                                    "Enfermidade xustificada",
                                    "Visita médica",
                                    "Actividade escolar",
                                    "Viaxe familiar",
                                ]
                            )
                        elif status == AttendanceType.ABSENT:
                            notes = random.choice(["", "", "Sen notificación previa"])

                        try:
                            _, created = Attendance.objects.get_or_create(
                                enrollment=enrollment,
                                date=class_date,
                                defaults={
                                    "academic_year": ay,
                                    "status": status,
                                    "notes": notes,
                                },
                            )
                            if created:
                                total_attendance += 1
                        except Exception as e:
                            self.stdout.write(
                                self.style.ERROR(f"    Erro asistencia: {e}")
                            )

        self.stdout.write(
            self.style.SUCCESS(f"  ✅ {total_attendance} rexistros de asistencia")
        )

        # ── RESUMO FINAL ──────────────────────────────────────────────────
        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("════════════════════════════════"))
        self.stdout.write(self.style.SUCCESS("  Seed completado correctamente  "))
        self.stdout.write(self.style.SUCCESS("════════════════════════════════"))
        self.stdout.write(f"  Organizacións : {Organization.objects.count()}")
        self.stdout.write(f"  Cursos        : {AcademicYear.objects.count()}")
        self.stdout.write(f"  Instrumentos  : {Instrument.objects.count()}")
        self.stdout.write(f"  Usuarios      : {User.objects.count()}")
        self.stdout.write(
            f"    Admins      : {User.objects.filter(role=Role.ADMIN).count()}"
        )
        self.stdout.write(
            f"    Profesores  : {User.objects.filter(role=Role.TEACHER).count()}"
        )
        self.stdout.write(
            f"    Alumnos     : {User.objects.filter(role=Role.STUDENT).count()}"
        )
        self.stdout.write(f"  Grupos        : {AcademicGroup.objects.count()}")
        self.stdout.write(f"  Matrículas    : {Enrollment.objects.count()}")
        self.stdout.write(f"  Asistencia    : {Attendance.objects.count()}")
        self.stdout.write("")
        self.stdout.write("  Credenciais de acceso:")
        self.stdout.write("    admin@admin.com          / admin")
        self.stdout.write("    admin.ordes@musixest.app / Changeme123.")
        self.stdout.write("    admin.arca@musixest.app  / Changeme123.")
        self.stdout.write("    (resto de usuarios)      / Changeme123.")
