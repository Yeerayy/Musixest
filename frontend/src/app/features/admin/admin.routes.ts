//
import { Routes } from "@angular/router";
//
import { AdminDashboardComponent } from "./admin-dashboard/admin-dashboard.component";
import { CreateUsersComponent } from "./create_users/create_users.component";
import { NotFoundComponent } from "../../shared/components/page-not-found/page-not-found.component";

export const routes: Routes = [
  {
    path: "",
    title: "Musixest | Crear Usuarios",
    component: AdminDashboardComponent,
  },
  {
    path: "usuarios",
    title: "Musixest | Usuarios rexistrados",
    component: CreateUsersComponent,
  },
  {
    // TODO: Añadir vistas
    path: "creacion/usuario",
    title: "Musixest | Crear Usuarios",
    component: CreateUsersComponent,
  },
  {
    // TODO: Añadir vistas
    path: "creacion/grupo",
    title: "Musixest | Crear Grupos",
    component: CreateUsersComponent,
  },
  /* REDIRECCIÓN */
  {
    path: "**",
    title: "Error",
    component: NotFoundComponent,
  },
];

export default routes;
