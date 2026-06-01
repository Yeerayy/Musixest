import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../../core/auth/auth.service";
import { UserService } from "../../user/user.service";
import { UsersService } from "../../../core/services/users.service";

@Component({
  selector: "force-password-component",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./force-password.component.html",
})
export class ForcePasswordComponent {
  private userService = inject(UserService);
  private usersService = inject(UsersService);
  private authService = inject(AuthService);
  private router = inject(Router);

  oldPassword = signal("");
  newPassword = signal("");
  confirmPassword = signal("");

  isSaving = signal(false);
  error = signal<string | null>(null);

  changePassword() {
    if (!this.oldPassword() || !this.newPassword() || !this.confirmPassword()) {
      this.error.set("Todos os campos son obrigatorios.");
      return;
    }

    if (this.newPassword() !== this.confirmPassword()) {
      this.error.set("Os contrasinais novos non coinciden.");
      return;
    }

    const currentUser = this.userService.user();
    if (!currentUser) return;

    this.isSaving.set(true);
    this.error.set(null);

    this.usersService
      .change_password(currentUser.id, {
        old_password: this.oldPassword(),
        new_password: this.newPassword(),
      })
      .subscribe({
        next: () => {
          this.authService.logout();
          this.router.navigate(["/"], {
            state: {
              message: "Contrasinal actualizado. Inicia sesión de novo.",
            },
          });
        },
        error: (err) => {
          this.error.set(
            err.error?.error || "O contrasinal actual non é correcto.",
          );
          this.isSaving.set(false);
        },
      });
  }

  logout() {
    this.authService.logout();
    this.router.navigate([""]);
  }
}
