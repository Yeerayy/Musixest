import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";
import { Role } from "../../core/enums/role.enum";
import { UserService } from "../user/user.service";

export const AuthenticatedAdminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const userService = inject(UserService);

  const user = userService.user();
  const role = user?.role as Role;

  if (user?.force_password_change) {
    router.navigate(["/cambio-contrasinal"]);
    return false;
  }

  if (role === Role.Admin) {
    return true;
  }

  if (role !== null) {
    router.navigate(["/panel/"]);
  } else {
    router.navigate(["/"]);
  }
  return false;
};
