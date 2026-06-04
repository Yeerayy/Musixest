import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from "@angular/router";

import { AuthService } from "../../core/auth/auth.service";
import { Role } from "../../core/enums/role.enum";
import { UserService } from "../user/user.service";

@Component({
  selector: "login-component",
  standalone: true,
  imports: [ReactiveFormsModule],
  host: { class: "flex flex-col grow justify-center lg:items-center" },
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  resetModal = viewChild<ElementRef<HTMLDialogElement>>("resetModalRef");

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);

  is_correct_login = signal<boolean>(true);
  resetError = signal<string | null>(null);
  resetSuccess = signal<boolean>(false);
  isSubmittingReset = signal<boolean>(false);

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
    this.resetError.set(null);
    this.resetSuccess.set(false);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      this.resetError.set("Por favor, introduce un email válido.");
      return;
    }

    this.isSubmittingReset.set(true);

    this.authService.requestPasswordReset(email).subscribe({
      next: () => {
        this.resetSuccess.set(true);
        this.isSubmittingReset.set(false);
        setTimeout(() => this.closeResetModal(), 3000);
      },
      error: () => {
        this.resetError.set(
          "Houbo un erro ao enviar o aviso. Inténtao de novo.",
        );
        this.isSubmittingReset.set(false);
      },
    });
  }

  openResetModal() {
    this.resetError.set(null);
    this.resetSuccess.set(false);
    this.resetModal()?.nativeElement.showModal();
  }

  closeResetModal() {
    this.resetModal()?.nativeElement.close();
  }
}
