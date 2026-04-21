import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

export const AuthGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);

    // Usamos a comprobación estrita que vimos antes para evitar falsos positivos
    const token = localStorage.getItem("access_token");

    const hasToken =
        token !== null &&
        token.trim() !== "" &&
        token !== "null" &&
        token !== "undefined";

    if (hasToken) {
        return true; // Deixamos pasar
    } else {
        localStorage.removeItem("access_token");

        // Expulsamos ao usuario á pantalla de login
        router.navigate(["/"]);
        return false;
    }
};
