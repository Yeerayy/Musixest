import { Routes } from "@angular/router";
import { LoginComponent } from "./features/login/login.component";
import { NotFoundComponent } from "./shared/components/page-not-found/page-not-found.component";
import { IsAuthenticatedGuard } from "./core/auth/is-authenticated.guard";
import { AuthenticatedAdminGuard } from "./features/admin/authenticated-admin.guard";
import { AuthenticatedUserGuard } from "./features/user/authenticated-user.guard";
import { ForcePasswordComponent } from "./features/login/force-password/force-password.component";

export const routes: Routes = [
  {
    path: "",
    title: "Musixest | Login",
    component: LoginComponent,
    canActivate: [IsAuthenticatedGuard],
  },
  {
    path: "cambio-contrasinal",
    title: "Musixest | Acción Requerida",
    component: ForcePasswordComponent,
  },
  {
    path: "legal",
    loadChildren: () => import("./legal/legal.routes"),
  },
  {
    path: "panel/admin",
    loadChildren: () => import("./features/admin/admin.routes"),
    canActivate: [AuthenticatedAdminGuard],
  },
  {
    path: "panel",
    loadChildren: () => import("./core/features.routes"),
    canActivate: [AuthenticatedUserGuard],
  },
  {
    path: "**",
    title: "Error 404",
    component: NotFoundComponent,
  },
];
