import { Component, computed, inject } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";

import { ThemeControllerComponent } from "../../components/theme-controller/theme-controller.component";
import { NavigationService } from "../../../core/services/navigation.service";
import { Theme } from "../../../core/enums/theme.enum";
import { UserService } from "../../../features/user/user.service";
import { AuthService } from "../../../core/auth/auth.service";
import { Role } from "../../../core/enums/role.enum";

@Component({
  selector: "header-component",
  imports: [RouterLink, ThemeControllerComponent, RouterLinkActive],
  templateUrl: "./header.component.html",
})
export class HeaderComponent {
  protected userService = inject(UserService);
  private navigationService = inject(NavigationService);

  private authService = inject(AuthService);

  role = Role;

  navLinks = this.navigationService.navLinks;

  logoSrc = computed(() => {
    return this.userService.theme() === Theme.Dark
      ? "/assets/favicon_fondo_claro.png"
      : "/assets/favicon_fondo_oscuro.png";
  });

  profileRoute = computed(() => {
    const user = this.userService.user();

    if (!user) return ["/login"];

    return user.role === Role.Admin
      ? ["/panel/admin/perfil"]
      : ["panel/perfil"];
  });

  logout() {
    this.authService.logout();
  }
}
