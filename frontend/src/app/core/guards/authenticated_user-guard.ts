import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

import { AuthService } from "../services/auth.service";
import { Role } from "../enums/role.enum";

export const AuthenticatedUserGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const authService = inject(AuthService);

    const role = authService.user()?.role as Role;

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
