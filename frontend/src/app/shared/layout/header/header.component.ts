import { Component, computed, inject } from "@angular/core";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { ThemeControllerComponent } from "../../components/theme-controller/theme-controller.component";
import { AuthService } from "../../../core/auth/auth.service";
import { NavigationService } from "../../../core/services/navigation.service";
import { Theme } from "../../../features/user/theme.enum";
import { UserService } from "../../../features/user/user.service";

@Component({
  selector: "header-component",
  imports: [RouterLink, ThemeControllerComponent, RouterLinkActive],
  templateUrl: "./header.component.html",
})
export class HeaderComponent {
  userService = inject(UserService);
  authService = inject(AuthService);
  router = inject(Router);
  navigationService = inject(NavigationService);

  navLinks = this.navigationService.navLinks;

  logoSrc = computed(() => {
    return this.userService.theme() === Theme.Dark
      ? "/assets/favicon_fondo_claro.png"
      : "/assets/favicon_fondo_oscuro.png";
  });

  onLogout() {
    this.authService.logout();

    this.router.navigate(["/"]);
  }
}
