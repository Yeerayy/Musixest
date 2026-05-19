import { Component, computed, inject, signal } from "@angular/core";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { AuthService } from "../../../../core/services/auth.service";
import { ThemeControllerComponent } from "../../ui/theme-controller/theme-controller.component";
import { NavigationService } from "../../../../core/services/navigation.service";

@Component({
  selector: "header-component",
  imports: [RouterLink, ThemeControllerComponent, RouterLinkActive],
  templateUrl: "./header.component.html",
})
export class HeaderComponent {
  authService = inject(AuthService);
  router = inject(Router);
  navigationService = inject(NavigationService);

  user = this.authService.user;
  navLinks = this.navigationService.navLinks;

  logoSrc = computed(() => {
    return this.authService.theme() === "DarkTheme"
      ? "/assets/favicon_fondo_claro.png"
      : "/assets/favicon_fondo_oscuro.png";
  });

  onLogout() {
    this.authService.logout();

    this.router.navigate(["/"]);
  }
}
