import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

import { UserService } from "./user.service";
import { Role } from "../../core/enums/role.enum";

export const AuthenticatedUserGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userService = inject(UserService);

  const user = userService.user();
  const role = user?.role as Role;

  if (user?.force_password_change) {
    router.navigate(["/cambio-contrasinal"]);
    return false;
  }

  if (role === Role.Student || role === Role.Teacher) {
    return true;
  }

  if (role === Role.Admin) {
    router.navigate(["/panel/admin/"]);
  } else {
    router.navigate(["/"]);
  }
  return false;
};
