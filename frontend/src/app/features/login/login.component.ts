import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService } from "../../core/auth/auth.service";
import { Router } from "@angular/router";
import { Role } from "../../core/enums/role.enum";
import { UserService } from "../user/user.service";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environment/environment";

@Component({
  selector: "login-component",
  standalone: true,
  imports: [ReactiveFormsModule],
  host: { class: "flex flex-col grow justify-center lg:items-center" },
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  authService = inject(AuthService);
  userService = inject(UserService);
  http = inject(HttpClient);
  router = inject(Router);

  is_correct_login = signal<boolean>(true);

  loginForm = this.fb.group({
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required]],
  });

  onSubmit() {
    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;
    this.authService.login(email!, password!).subscribe({
      next: () => {
        this.is_correct_login.set(true);
        const user = this.userService.user();
        if (user?.force_password_change) {
          this.router.navigate(["/cambio-contrasinal"]);
        } else if (user?.role === Role.Admin) {
          this.router.navigate(["/panel/admin"]);
        } else {
          this.router.navigate(["/panel"]);
        }
      },
      error: () => this.is_correct_login.set(false),
    });
  }

  requestReset(email: string) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Por favor, introduce un email válido.");
      return;
    }

    this.http
      .post(`${environment.apiUrl}/users/request-password-reset/`, { email })
      .subscribe(() => alert("Aviso enviado á administración."));
  }

  openResetModal() {
    (document.getElementById("reset_modal") as HTMLDialogElement).showModal();
  }

  closeResetModal() {
    (document.getElementById("reset_modal") as HTMLDialogElement).close();
  }
}
