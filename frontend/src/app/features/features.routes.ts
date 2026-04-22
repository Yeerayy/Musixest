import { Routes } from "@angular/router";
import { HomeComponent } from "../components/home/home.component";
import { MaterialComponent } from "./material/material.component";
import { CalendarComponent } from "./calendar/calendar.component";
import { AttendanceComponent } from "./attendance/attendance.component";
import { NotFoundComponent } from "../shared/components/not-found/not-found.component";
import { UserSettingsComponent } from "../components/user/user-settings/user-settings.component";
import { UserProfileComponent } from "../components/user/user-profile/profile.component";
import { isAdminGuard } from "../core/guards/is_admin-guard";

export const routes: Routes = [
    // Rutas globais
    {
        path: "",
        title: "Musixest | Inicio",
        component: HomeComponent,
    },
    {
        path: "material",
        title: "Musixest | Materiais",
        component: MaterialComponent,
    },
    {
        path: "calendario",
        title: "Musixest | Calendario",
        component: CalendarComponent,
    },
    {
        path: "asistencia",
        title: "Musixest | Asistencia",
        component: AttendanceComponent,
    },
    {
        path: "perfil",
        title: "Musixest | Perfil",
        component: UserProfileComponent,
    },
    {
        path: "axustes",
        title: "Musixest | Axustes",
        component: UserSettingsComponent,
    },
    {
        path: "admin",
        loadChildren: () => import("../admin/admin.routes"),
        canActivate: [isAdminGuard],
    },
    /* REDIRECIÓN */
    {
        path: "**",
        title: "Error",
        component: NotFoundComponent,
    },
];

export default routes;
