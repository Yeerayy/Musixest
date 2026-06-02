import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { catchError, of, switchMap } from "rxjs";

import { UsersService } from "../../../../core/services/users.service";
import { InstrumentsService } from "../../../../core/services/instruments/instruments.service";
import { InstrumentInterface } from "../../../../core/services/instruments/instrument.interface";
import { Role } from "../../../../core/enums/role.enum";
import { CreateUserPayload } from "../../../user/user.interface";
import { EnrollmentsService } from "../../../../enrollment/enrollment.service";
import { GroupsService } from "../../../../core/services/groups.service";
import { GroupInterface } from "../../../group/group.interface";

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
  tempPassword = signal<string | null>(null);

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
    this.tempPassword.set(null);

    const payload: CreateUserPayload = {
      first_name: this.form.first_name,
      last_name: this.form.last_name,
      email: this.form.email,
      role: this.form.role,
      dark_mode: false,
      keep_screen_on: false,
      notifications_enabled: false,
    };
    const selectedGroupId = this.form.group;

    this.usersService
      .post_user(payload)
      .pipe(
        switchMap((newUser) => {
          if ((newUser as any).temp_password) {
            this.tempPassword.set((newUser as any).temp_password);
          }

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
          this.success.set(true);

          if (!result.assigned) {
            this.error.set(
              "O usuario creouse correctamente, pero houbo un fallo ao asignalo ao grupo. Por favor, asígneo manualmente.",
            );
          }
        },
        error: (err) => {
          this.error.set(
            "Erro na creación do usuario. Comproba se o email xa existe.",
          );
          this.loading.set(false);
          console.error(err);
        },
      });
  }

  copyPassword() {
    const pwd = this.tempPassword();
    if (pwd) {
      navigator.clipboard.writeText(pwd).catch(() => {
        const el = document.createElement("textarea");
        el.value = pwd;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      });
    }
  }

  goToUsers() {
    this.router.navigate(["panel/admin/ver/usuarios"]);
  }
}
