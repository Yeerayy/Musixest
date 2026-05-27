import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { UsersService } from "../../../../core/users/users.service";
import { InstrumentsService } from "../../../../core/instruments/instruments.service";
import { InstrumentInterface } from "../../../../core/instruments/instrument.interface";
import { Role } from "../../../../core/enums/role.enum";
import {
  CreateUserPayload,
  UserInterface,
} from "../../../../core/users/user.interface";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { catchError, of, switchMap } from "rxjs";
import { EnrollmentsService } from "../../../../enrollment/enrollment.service";
import { GroupsService } from "../../../../core/groups/groups.service";
import { GroupInterface } from "../../../../core/groups/group.interface";

@Component({
  selector: "create-users",
  imports: [FormsModule, RouterLink],
  templateUrl: "./create-users.component.html",
})
export class CreateUsersComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private usersService = inject(UsersService);
  private instrumentsService = inject(InstrumentsService);
  private router = inject(Router);

  private groupsService = inject(GroupsService);
  private enrollmentsService = inject(EnrollmentsService);

  instruments = signal<InstrumentInterface[]>([]);
  groups = signal<GroupInterface[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  roles = [
    { value: Role.Student, label: "Alumnado" },
    { value: Role.Teacher, label: "Profesorado" },
    { value: Role.Admin, label: "Administración" },
  ];

  form = {
    first_name: "",
    last_name: "",
    email: "",
    role: Role.Student,
    instrument: "",
    group: "",
  };

  ngOnInit() {
    this.instrumentsService
      .get_all_instruments()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.instruments.set(data),
        error: (err) => console.error("Erro cargando instrumentos:", err),
      });

    this.groupsService
      .get_all_groups()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.groups.set(data),
        error: (err) => console.error("Erro cargando grupos:", err),
      });
  }

  get showInstrument(): boolean {
    return this.form.role === Role.Student;
  }

  get showGroup(): boolean {
    return this.form.role === Role.Student || this.form.role === Role.Teacher;
  }

  onSubmit() {
    this.loading.set(true);
    this.error.set(null);

    const payload: CreateUserPayload = {
      first_name: this.form.first_name,
      last_name: this.form.last_name,
      email: this.form.email,
      role: this.form.role,
      password: "Changeme123.",
      dark_mode: false,
      keep_screen_on: false,
      notifications_enabled: false,
    };
    const selectedGroupId = this.form.group;

    this.usersService
      .post_user(payload)
      .pipe(
        switchMap((newUser) => {
          if (!selectedGroupId) return of({ user: newUser, assigned: true });

          if (newUser.role === Role.Student) {
            return this.enrollmentsService
              .enrollStudent({ student: newUser.id, group: selectedGroupId })
              .pipe(
                switchMap(() => of({ user: newUser, assigned: true })),
                catchError((err) => {
                  console.error("Fallo matrícula", err);
                  return of({ user: newUser, assigned: false });
                }),
              );
          }

          if (newUser.role === Role.Teacher) {
            return this.groupsService
              .patch_group(selectedGroupId, { teacher: newUser.id })
              .pipe(
                switchMap(() => of({ user: newUser, assigned: true })),
                catchError((err) => {
                  console.error("Fallo asignación profesor", err);
                  return of({ user: newUser, assigned: false });
                }),
              );
          }

          return of({ user: newUser, assigned: true });
        }),
      )
      .subscribe({
        next: (result) => {
          this.loading.set(false);

          if (result.assigned) {
            this.success.set(true);
            setTimeout(
              () => this.router.navigate(["panel/admin/ver/usuarios"]),
              1500,
            );
          } else {
            // El usuario se creó, pero la asignación falló. Informamos con precisión.
            this.error.set(
              "O usuario creouse correctamente, pero houbo un fallo ao asignalo ao grupo. Por favor, asígneo manualmente.",
            );
            this.form.email = ""; // Limpiamos para evitar reenvíos accidentales
          }
        },
        error: (err) => {
          // Este bloque ahora solo se ejecuta si falla la CREACIÓN del usuario (ej. email duplicado)
          this.error.set(
            "Erro na creación do usuario. Comproba se o email xa existe.",
          );
          this.loading.set(false);
          console.error(err);
        },
      });
  }
}
