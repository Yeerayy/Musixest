import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { Role } from "../enums/role.enum";

export const isAdminGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);

    const user = inject(AuthService);

    if ((user.role() as Role) === Role.Admin) {
        return true;
    } else {
        // Expulsamos ao usuario no caso de que tente entrar
        router.navigate(["/panel/"]);
        return false;
    }
};
