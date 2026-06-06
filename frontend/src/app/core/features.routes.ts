import { Routes } from "@angular/router";
import { MaterialComponent } from "../material/material.component";
import { CalendarComponent } from "../calendar/calendar.component";
import { AttendanceComponent } from "../attendance/attendance.component";
import { NotFoundComponent } from "../shared/components/page-not-found/page-not-found.component";
import { ScoreViewer } from "../material/score-viewer/score-viewer.component";
import { UserProfileComponent } from "../features/user/user-profile/user-profile.component";
import { UserDashboardComponent } from "../home/user-dashboard.component";
import { PassListComponent } from "../features/group/pass-list/pass-list.component";
import { AuthenticatedStudentGuard } from "../features/user/authenticated-student.guard";
import { AuthenticatedTeacherGuard } from "../features/user/authenticated-teacher.guard";

export const routes: Routes = [
  {
    path: "",
    title: "Musixest | Inicio",
    component: UserDashboardComponent,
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
    path: "perfil",
    title: "Musixest | Perfil",
    component: UserProfileComponent,
  },
  {
    path: "material/visor",
    title: "Musixest | Visor",
    component: ScoreViewer,
  },
  {
    path: "asistencia/pasar-lista",
    title: "Musixest | Pasar Lista",
    component: PassListComponent,
    canActivate: [AuthenticatedTeacherGuard],
  },
  {
    path: "asistencia",
    title: "Musixest | Asistencia",
    component: AttendanceComponent,
    canActivate: [AuthenticatedStudentGuard],
  },
  {
    path: "**",
    title: "Error",
    component: NotFoundComponent,
  },
];

export default routes;
