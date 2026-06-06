import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";
import { UserService } from "./user.service";
import { Role } from "../../core/enums/role.enum";

export const AuthenticatedTeacherGuard: CanActivateFn = () => {
  const router = inject(Router);
  const user = inject(UserService).user();

  if (user?.force_password_change) {
    router.navigate(["/cambio-contrasinal"]);
    return false;
  }

  if (user?.role === Role.Teacher) return true;

  router.navigate(["/panel/"]);
  return false;
};
