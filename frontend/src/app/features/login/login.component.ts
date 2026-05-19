import { Component, inject, signal } from "@angular/core";
import { AuthService } from "../../core/auth/auth.service";
import { Router } from "@angular/router";
import { Role } from "../../core/enums/role.enum";
import { UserService } from "../user/user.service";

@Component({
  selector: "login-component",
  imports: [],
  host: {
    class: "flex flex-col grow justify-center lg:items-center",
  },
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  authService = inject(AuthService);
  userService = inject(UserService);

  router = inject(Router);

  is_correct_login = signal<boolean>(true);

  onSubmit(email: string, password: string) {
    this.authService.login(email, password).subscribe({
      next: () => {
        this.is_correct_login.set(true);

        if ((this.userService.user()?.role as Role) === Role.Admin) {
          this.router.navigate(["/panel/admin"]);
        } else {
          this.router.navigate(["/panel"]);
        }
      },
      error: (err) => {
        this.is_correct_login.set(false);
        console.error("Erro no login: ", err);
      },
    });
  }
}
