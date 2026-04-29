import { inject } from "@angular/core";
import { type CanActivateFn } from "@angular/router";

import { AuthService } from "../services/auth.service";

export const IsAuthenticatedGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);

    if (authService.isLoggedIn()) {
        return false;
    } else {
        return true;
    }
};
