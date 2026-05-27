import { computed, inject, Injectable } from "@angular/core";
import { Role } from "../enums/role.enum";
import { UserService } from "../../features/user/user.service";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  private userService = inject(UserService);

  public readonly userLinks = [
    { label: "Inicio", path: "panel/", iconId: "home" },
    { label: "Material", path: "panel/material", iconId: "material" },
    { label: "Calendario", path: "panel/calendario", iconId: "calendar" },
    { label: "Asistencia", path: "panel/asistencia", iconId: "attendance" },
  ];

  public readonly adminLinks = [
    { label: "Grupos", path: "panel/admin/ver/grupos", iconId: "groups" },
    { label: "Usuarios", path: "panel/admin/ver/usuarios", iconId: "users" },
    {
      label: "Instrumentos",
      path: "panel/admin/ver/instrumentos",
      iconId: "instruments",
    },
    { label: "Horarios", path: "panel/admin/horarios", iconId: "schedule" },
  ];

  public navLinks = computed(() => {
    const user = this.userService.user();

    if (!user) return [];

    return user.role === Role.Admin ? this.adminLinks : this.userLinks;
  });
}
