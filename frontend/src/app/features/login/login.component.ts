import { Component, inject } from "@angular/core";
import { AuthService } from "../../core/services/auth.service";
import { Router } from "@angular/router";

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
                this.router.navigate(["panel/inicio/"]);
            },
            error: (err) => console.error("Erro no login: ", err),
        });
    }
}
