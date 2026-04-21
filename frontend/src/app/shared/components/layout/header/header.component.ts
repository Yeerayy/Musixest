import { Component, inject } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../../../core/services/auth.service";
import { ThemeControllerComponent } from "../../ui/theme-controller/theme-controller.component";

@Component({
    selector: "header-component",
    imports: [RouterLink, ThemeControllerComponent],
    templateUrl: "./header.component.html",
})
export class HeaderComponent {
    /* NAVEGACIÓN */
    navLinks = [
        { label: "Material", path: "panel/material" },
        { label: "Calendario", path: "panel/calendario" },
        { label: "Asistencia", path: "panel/asistencia" },
    ];

    authService = inject(AuthService);
    router = inject(Router);

    onLogout() {
        this.authService.logout();

        this.router.navigate(["/"]);
    }

    setSrcOnTheme() {
        if (localStorage.getItem("musixest_theme") === "DarkTheme") {
            return "/assets/favicon_fondo_claro.png";
        } else {
            return "/assets/favicon_fondo_oscuro.png";
        }
    }
}
