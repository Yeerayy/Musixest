import { Routes } from "@angular/router";
import { LoginComponent } from "./features/login/login.component";
import { AuthGuard } from "./core/guards/auth-guard";
import { NotFoundComponent } from "./shared/components/not-found/not-found.component";
import { GuestGuard } from "./core/guards/guest-guard";

export const routes: Routes = [
    // Login (pública)
    {
        path: "",
        title: "Musixest | Login",
        component: LoginComponent,
        canActivate: [GuestGuard],
    },
    // Rutas globais (protexidas)
    {
        path: "panel",
        loadChildren: () => import("./features/features.routes"),
        canActivate: [AuthGuard],
    },
    /* REDIRECCIÓN */
    {
        path: "**",
        title: "Error",
        component: NotFoundComponent,
    },
];
