import { Routes } from "@angular/router";

import { LoginComponent } from "./features/login/login.component";
import { NotFoundComponent } from "./shared/components/not-found/not-found.component";
import { IsAuthenticatedGuard } from "./core/guards/is_authenticated-guard";
import { AuthenticatedUserGuard } from "./core/guards/authenticated_user-guard";
import { AuthenticatedAdminGuard } from "./core/guards/authenticated_admin-guard";

export const routes: Routes = [
    // Login (pública)
    {
        path: "",
        title: "Musixest | Login",
        component: LoginComponent,
        canActivate: [IsAuthenticatedGuard],
    },
    // Rutas globais (protexidas)
    {
        path: "panel/admin",
        loadChildren: () => import("./admin/admin.routes"),
        canActivate: [AuthenticatedAdminGuard],
    },
    {
        path: "panel",
        loadChildren: () => import("./features/features.routes"),
        canActivate: [AuthenticatedUserGuard],
    },
    /* REDIRECCIÓN */
    {
        path: "**",
        title: "Error 404",
        component: NotFoundComponent,
    },
];
