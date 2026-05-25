import { Routes } from "@angular/router";
import { MaterialComponent } from "../material/material.component";
import { CalendarComponent } from "../calendar/calendar.component";
import { AttendanceComponent } from "../attendance/attendance.component";
import { NotFoundComponent } from "../shared/components/page-not-found/page-not-found.component";
import { HomeComponent } from "../home/user-dashboard.component";
import { ScoreViewer } from "../material/score-viewer/score-viewer.component";
import { UserProfileComponent } from "../features/user/user-profile/profile.component";
import { UserSettingsComponent } from "../features/user/user-settings/user-settings.component";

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
    path: "material/visor",
    title: "Musixest | Visor",
    component: ScoreViewer,
  },
  /* REDIRECIÓN */
  {
    path: "**",
    title: "Error",
    component: NotFoundComponent,
  },
];

export default routes;
