import { Component, inject, signal } from "@angular/core";
import { AuthService } from "../../../../core/services/auth.service";

@Component({
    selector: "theme-controller-component",
    imports: [],
    templateUrl: "./theme-controller.component.html",
})
export class ThemeControllerComponent {
    private authService = inject(AuthService);

    // Creamos un valor computado para que o checkbox saiba o seu estado
    isDarkMode = signal(this.authService.theme() === "DarkTheme");

    onThemeChange(event: Event) {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.authService.toggleTheme(isChecked);
    }
}
