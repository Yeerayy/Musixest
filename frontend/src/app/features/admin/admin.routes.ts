import { Routes } from "@angular/router";

import { AdminDashboardComponent } from "./admin-dashboard/admin-dashboard.component";
import { CreateUsersComponent } from "./users/create-users/create-users.component";
import { NotFoundComponent } from "../../shared/components/page-not-found/page-not-found.component";
import { ViewUsersComponent } from "./users/view-users/view-users.component";
import { ViewGroupsComponent } from "./groups/view-groups/view-groups.component";
import { CreateGroupsComponent } from "./groups/create-groups/create-groups.component";
import { UserProfileComponent } from "../user/user-profile/user-profile.component";
import { CreateInstrumentsComponent } from "./instruments/create-instruments/create-instruments.component";
import { ViewInstrumentsComponent } from "./instruments/view-instruments/view-instruments.component";

export const routes: Routes = [
  {
    path: "",
    title: "Musixest | Panel Principal",
    component: AdminDashboardComponent,
  },
  {
    path: "ver/usuarios",
    title: "Musixest | Ver Usuarios",
    component: ViewUsersComponent,
  },
  {
    path: "creacion/usuarios",
    title: "Musixest | Crear Usuarios",
    component: CreateUsersComponent,
  },
  {
    path: "ver/grupos",
    title: "Musixest | Ver Grupos",
    component: ViewGroupsComponent,
  },
  {
    path: "creacion/grupos",
    title: "Musixest | Crear Grupos",
    component: CreateGroupsComponent,
  },
  {
    path: "ver/instrumentos",
    title: "Musixest | Ver Instrumentos",
    component: ViewInstrumentsComponent,
  },
  {
    path: "creacion/instrumentos",
    title: "Musixest | Crear Instrumentos",
    component: CreateInstrumentsComponent,
  },
  {
    path: "ver/horarios",
    title: "Musixest | Ver Horarios",
    loadComponent: () =>
      import("../../calendar/calendar.component").then(
        (m) => m.CalendarComponent,
      ),
  },
  {
    path: "perfil",
    title: "Musixest | Perfil",
    component: UserProfileComponent,
  },
  {
    path: "**",
    title: "Error",
    component: NotFoundComponent,
  },
];

export default routes;
