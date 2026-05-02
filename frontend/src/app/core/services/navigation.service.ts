import { computed, inject, Injectable } from "@angular/core";
import { AuthService } from "./auth.service";
import { Role } from "../enums/role.enum";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  private authService = inject(AuthService);

  public readonly userLinks = [
    { label: "Inicio", path: "panel/", iconId: "home" },
    { label: "Material", path: "panel/material", iconId: "material" },
    { label: "Calendario", path: "panel/calendario", iconId: "calendar" },
    { label: "Asistencia", path: "panel/asistencia", iconId: "attendance" },
  ];

  public readonly adminLinks = [
    { label: "Inicio", path: "panel/admin/", iconId: "home" },
    { label: "Usuarios", path: "panel/admin/usuarios/", iconId: "users" },
  ];

  public navLinks = computed(() => {
    const user = this.authService.user();

    if (!user) return [];

    if ((user.role as Role) === Role.Admin) {
      return this.adminLinks;
    } else {
      return this.userLinks;
    }
  });
}
