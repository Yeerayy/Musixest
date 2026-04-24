import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

import { AuthService } from "../services/auth.service";
import { Role } from "../enums/role.enum";

export const LoggedGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const authService = inject(AuthService);

    if (authService.isLoggedIn()) {
        if ((authService.user()?.role as Role) === Role.Admin) {
            router.navigate(["/panel/admin/"]);
        } else {
            router.navigate(["/panel/"]);
        }
        return false;
    } else {
        return true;
    }
};
