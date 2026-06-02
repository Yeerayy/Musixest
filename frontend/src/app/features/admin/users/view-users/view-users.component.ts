import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from "@angular/core";
import { TitleCasePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";

import { catchError, filter, forkJoin, of, switchMap } from "rxjs";

import { UsersService } from "../../../../core/services/users.service";
import { UserInterface } from "../../../user/user.interface";
import { RolePipe } from "../../../../core/pipes/role.pipe";
import { Role } from "../../../../core/enums/role.enum";
import { UserInteractionService } from "../../../../shared/components/user-interaction/user-interaction.service";

@Component({
  selector: "view-users-component",
  imports: [TitleCasePipe, RolePipe, RouterLink, FormsModule],
  templateUrl: "./view-users.component.html",
})
export class ViewUsersComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private usersService = inject(UsersService);
  private userInteractionService = inject(UserInteractionService);

  users = signal<UserInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeFilter = signal<Role | null>(null);

  editingUser = signal<UserInterface | null>(null);
  isSaving = signal(false);
  showInactive = signal(false);

  editForm = {
    first_name: "",
    last_name: "",
    role: Role.Student,
    is_active: true,
  };

  roleFilters = [
    { value: Role.Teacher, label: "Profesorado" },
    { value: Role.Student, label: "Alumnado" },
    { value: Role.Admin, label: "Administración" },
  ];

  filteredUsers = computed(() => {
    let list = this.users();

    const filter = this.activeFilter();
    if (filter) {
      list = list.filter((u) => u.role === filter);
    }

    if (!this.showInactive()) {
      list = list.filter((u) => u.is_active);
    }

    return list;
  });

  toggleInactive() {
    this.showInactive.update((val) => !val);
  }

  setFilter(role: Role | null) {
    this.activeFilter.set(role);
  }

  ngOnInit() {
    this.usersService
      .get_all_users()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.users.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set("Erro ao cargar os usuarios.");
          this.loading.set(false);
          console.error(err);
        },
      });
  }

  openEditModal(user: UserInterface) {
    this.editingUser.set(user);
    this.editForm = {
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
      is_active: user.is_active,
    };
    const modal = document.getElementById(
      "edit_user_modal",
    ) as HTMLDialogElement;
    modal?.showModal();
  }

  closeEditModal() {
    this.editingUser.set(null);
    const modal = document.getElementById(
      "edit_user_modal",
    ) as HTMLDialogElement;
    modal?.close();
  }

  saveEdit() {
    const userToEdit = this.editingUser();
    if (!userToEdit) return;

    this.isSaving.set(true);

    const baseDataUpdate$ = this.usersService
      .patch_user(userToEdit.id, {
        first_name: this.editForm.first_name,
        last_name: this.editForm.last_name,
        is_active: this.editForm.is_active,
      })
      .pipe(
        catchError((err) => {
          console.error("Erro datos básicos:", err);
          throw err;
        }),
      );

    const roleUpdate$ =
      userToEdit.role !== this.editForm.role
        ? this.usersService
            .change_user_role(userToEdit.id, this.editForm.role)
            .pipe(
              catchError((err) => {
                console.error("Erro cambiando rol:", err);
                throw err;
              }),
            )
        : of(null);

    forkJoin([baseDataUpdate$, roleUpdate$]).subscribe({
      next: ([updatedUser, roleResponse]) => {
        const finalRole = roleResponse ? this.editForm.role : userToEdit.role;

        this.users.update((currentUsers) =>
          currentUsers.map((u) =>
            u.id === updatedUser.id
              ? { ...u, ...updatedUser, role: finalRole }
              : u,
          ),
        );

        this.isSaving.set(false);
        this.closeEditModal();
      },
      error: () => {
        this.error.set(
          "Non se puideron aplicar todos os cambios. Revisa a túa conexión.",
        );
        this.isSaving.set(false);
        this.closeEditModal();
      },
    });
  }

  deleteUser(id: string, firstName: string, lastName: string) {
    this.userInteractionService
      .ask(
        `Estás seguro de que desexas eliminar a ${firstName} ${lastName}?`,
        "Esta acción é irreversible.",
      )
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => this.usersService.delete_user(id)),
      )
      .subscribe({
        next: () => {
          this.users.update((currentUsers) =>
            currentUsers.filter((u) => u.id !== id),
          );
        },
        error: (err) => {
          this.error.set(
            "Non se puido eliminar o usuario. Poida que teña datos asociados.",
          );
          console.error(err);
        },
      });
  }
}
