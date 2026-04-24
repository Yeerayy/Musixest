import { Routes } from "@angular/router";
import { LoginComponent } from "./features/login/login.component";
import { LoggedGuard } from "./core/guards/auth_redirect-guard";
import { NotFoundComponent } from "./shared/components/not-found/not-found.component";
import { isAdminGuard } from "./core/guards/is_admin-guard";
import { isUserGuard } from "./core/guards/is_user-guard";

export const routes: Routes = [
    // Login (pública)
    {
        path: "",
        title: "Musixest | Login",
        component: LoginComponent,
        // canActivate: [LoggedGuard],
    },
    // Rutas globais (protexidas)
    {
        path: "panel",
        loadChildren: () => import("./features/features.routes"),
        canActivate: [isUserGuard],
    },
    {
        path: "panel/admin",
        loadChildren: () => import("./admin/admin.routes"),
        canActivate: [isAdminGuard],
    },
    /* REDIRECCIÓN */
    {
        path: "**",
        title: "Error 404",
        component: NotFoundComponent,
    },
];
