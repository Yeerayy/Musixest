import { computed, inject, Injectable } from "@angular/core";

import { Role } from "../enums/role.enum";
import { UserService } from "../../features/user/user.service";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  private userService = inject(UserService);

  private readonly studentLinks = [
    { label: "Inicio", path: "panel/", iconId: "home" },
    { label: "Material", path: "panel/material", iconId: "material" },
    { label: "Calendario", path: "panel/calendario", iconId: "calendar" },
    { label: "Asistencia", path: "panel/asistencia", iconId: "attendance" },
  ];

  private readonly teacherLinks = [
    { label: "Inicio", path: "panel/", iconId: "home" },
    { label: "Material", path: "panel/material", iconId: "material" },
    { label: "Calendario", path: "panel/calendario", iconId: "calendar" },
    { label: "Asistencia", path: "panel/asistencia", iconId: "attendance" },
    {
      label: "Lista",
      path: "panel/asistencia/pasar-lista",
      iconId: "checklist",
    },
  ];

  public readonly adminLinks = [
    { label: "Panel", path: "panel/admin", iconId: "home" },
    { label: "Grupos", path: "panel/admin/ver/grupos", iconId: "groups" },
    { label: "Usuarios", path: "panel/admin/ver/usuarios", iconId: "users" },
    {
      label: "Horarios",
      path: "panel/admin/ver/horarios",
      iconId: "schedule",
    },
  ];

  public navLinks = computed(() => {
    const user = this.userService.user();

    if (!user) return [];

    if (user.role === Role.Admin) return this.adminLinks;
    if (user.role === Role.Teacher) return this.teacherLinks;
    return this.studentLinks;
  });
}
