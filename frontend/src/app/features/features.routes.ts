import { Routes } from "@angular/router";
import { HomeComponent } from "../components/home/home.component";
import { MaterialComponent } from "./material/material.component";
import { CalendarComponent } from "./calendar/calendar.component";
import { AttendanceComponent } from "./attendance/attendance.component";
import { NotFoundComponent } from "../shared/components/not-found/not-found.component";
import { UserSettingsComponent } from "../components/user/user-settings/user-settings.component";
import { UserProfileComponent } from "../components/user/user-profile/profile.component";

export const routes: Routes = [
    // Rutas globais
    {
        path: "inicio",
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
        component: UserSettingsComponent,
    },
    {
        path: "axustes",
        title: "Musixest | Axustes",
        component: UserProfileComponent,
    },
    /* REDIRECIÓN */
    {
        path: "**",
        title: "Error",
        component: NotFoundComponent,
    },
];

export default routes;
