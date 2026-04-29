import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

import { AuthService } from "../services/auth.service";
import { Role } from "../enums/role.enum";

export const AuthenticatedAdminGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const authService = inject(AuthService);

    const role = authService.user()?.role as Role;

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
