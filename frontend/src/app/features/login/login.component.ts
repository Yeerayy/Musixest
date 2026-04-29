import { Component, inject } from "@angular/core";
import { AuthService } from "../../core/services/auth.service";
import { Router } from "@angular/router";
import { Role } from "../../core/enums/role.enum";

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

    router = inject(Router);

    onSubmit(email: string, password: string) {
        this.authService.login(email, password).subscribe({
            next: () => {
                const user = this.authService.user();

                if ((user?.role as Role) === Role.Admin) {
                    this.router.navigate(["/panel/admin"]);
                } else {
                    this.router.navigate(["/panel"]);
                }
            },
            error: (err) => console.error("Erro no login: ", err),
        });
    }
}
