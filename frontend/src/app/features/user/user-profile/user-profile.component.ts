import { Component, inject, signal } from "@angular/core";
import { TitleCasePipe } from "@angular/common";

import { UserService } from "../user.service";
import { UsersService } from "../../../core/services/users.service";
import { RolePipe } from "../../../core/pipes/role.pipe";
import { Role } from "../../../core/enums/role.enum";
import { AuthService } from "../../../core/auth/auth.service";

@Component({
  selector: "user-profile-component",
  imports: [RolePipe, TitleCasePipe],
  templateUrl: "./user-profile.component.html",
})
export class UserProfileComponent {
  private usersService = inject(UsersService);
  private authService = inject(AuthService);
  protected userService = inject(UserService);

  protected user = this.userService.user;
  protected oldPassword = signal("");
  protected newPassword = signal("");
  protected confirmPassword = signal("");
  protected isSaving = signal(false);
  protected message = signal<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  isAdmin = () => {
    const role = this.userService.user()?.role;
    return role === Role.Admin;
  };

  isStudent = () => {
    const role = this.userService.user()?.role;
    return role === Role.Student;
  };

  protected userFullName(): string {
    const u = this.userService.user();
    if (!u) return "";
    return `${u.first_name} ${u.last_name}`;
  }

  protected changePassword() {
    if (!this.oldPassword() || !this.newPassword() || !this.confirmPassword()) {
      this.message.set({
        type: "error",
        text: "Todos os campos son obrigatorios.",
      });
      return;
    }
    if (this.newPassword() !== this.confirmPassword()) {
      this.message.set({
        type: "error",
        text: "Os contrasinais novos non coinciden.",
      });
      return;
    }

    const currentUser = this.userService.user();
    if (!currentUser) return;

    this.isSaving.set(true);
    this.message.set(null);

    this.usersService
      .change_password(currentUser.id, {
        old_password: this.oldPassword(),
        new_password: this.newPassword(),
      })
      .subscribe({
        next: () => {
          this.message.set({
            type: "success",
            text: "Contrasinal actualizado con éxito.",
          });
          this.isSaving.set(false);
          this.oldPassword.set("");
          this.newPassword.set("");
          this.confirmPassword.set("");
        },
        error: (err) => {
          const errorMsg =
            err.error?.error ||
            err.error?.old_password?.[0] ||
            "Erro ao cambiar o contrasinal.";
          this.message.set({ type: "error", text: errorMsg });
          this.isSaving.set(false);
        },
      });
  }

  protected logout() {
    this.authService.logout();
  }
}
