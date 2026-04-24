import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { Role } from "../enums/role.enum";

export const isUserGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);

    const authService = inject(AuthService);

    if ((authService.user()?.role as Role) === (Role.Student || Role.Teacher)) {
        return true;
    } else {
        router.navigate(["/panel/"]);
        return false;
    }
};
