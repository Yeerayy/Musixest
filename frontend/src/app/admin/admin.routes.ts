//
import { Routes } from "@angular/router";
//
import { CreateUsersComponent } from "./features/create_users/create_users.component";
import { AdminDashboardComponent } from "./features/admin_dashboard/admin_dashboard.component";
import { NotFoundComponent } from "../shared/components/not-found/not-found.component";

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
