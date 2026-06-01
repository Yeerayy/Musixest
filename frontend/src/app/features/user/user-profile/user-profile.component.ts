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
  protected userService = inject(UserService);
  private usersService = inject(UsersService);

  private authService = inject(AuthService);

  user = this.userService.user;
  role = Role;

  oldPassword = signal("");
  newPassword = signal("");
  confirmPassword = signal("");

  isSaving = signal(false);
  message = signal<{ type: "success" | "error"; text: string } | null>(null);
  prefsMessage = signal<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  userFullName(): string {
    const u = this.user();
    if (!u) return "";
    return `${u.first_name} ${u.last_name}`;
  }

  onThemeChange(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.userService.toggleTheme(isChecked);
    this.userService.updateField("dark_mode", isChecked);
  }

  saveUserPreferences() {
    const u = this.user();
    this.usersService
      .patch_user(u!.id, {
        dark_mode: u?.dark_mode,
        keep_screen_on: u?.keep_screen_on,
        notifications_enabled: u?.notifications_enabled,
      })
      .subscribe({
        next: (updated) => {
          this.userService.setUser(updated);
          this.prefsMessage.set({
            type: "success",
            text: "Preferencias gardadas correctamente.",
          });
          setTimeout(() => this.prefsMessage.set(null), 3000);
        },
        error: () => {
          this.prefsMessage.set({
            type: "error",
            text: "Erro ao gardar as preferencias.",
          });
        },
      });
  }

  changePassword() {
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
        next: (res) => {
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

  logout() {
    this.authService.logout();
  }
}
