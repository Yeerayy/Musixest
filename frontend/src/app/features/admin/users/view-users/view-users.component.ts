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

import { UsersService } from "../../../../core/services/users/users.service";
import { UserInterface } from "../../../../core/services/users/user.interface";
import { RolePipe } from "../../../../core/pipes/role.pipe";
import { Role } from "../../../../core/enums/role.enum";

@Component({
  selector: "view-users-component",
  imports: [TitleCasePipe, RolePipe, RouterLink],
  templateUrl: "./view-users.component.html",
})
export class ViewUsersComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private usersService = inject(UsersService);

  users = signal<UserInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeFilter = signal<Role | null>(null);

  roleFilters = [
    { value: Role.Teacher, label: "Profesorado" },
    { value: Role.Student, label: "Alumnado" },
    { value: Role.Admin, label: "Administración" },
  ];

  filteredUsers = computed(() => {
    const filter = this.activeFilter();
    if (!filter) return this.users();
    return this.users().filter((u) => u.role === filter);
  });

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
}
