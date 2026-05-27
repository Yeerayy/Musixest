import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from "@angular/core";
import { TitleCasePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { takeUntilDestroyed, toSignal } from "@angular/core/rxjs-interop";

import { MaterialService } from "../material/material.service";
import { UserService } from "../features/user/user.service";
import { GroupsService } from "../core/groups/groups.service";
import { GroupInterface } from "../core/groups/group.interface";
import {
  AttendanceService,
  AttendanceSummary,
} from "../attendance/attendance.service";
import { catchError, of } from "rxjs";
import { CustomDatePipe } from "../core/pipes/custom-date.pipe";

@Component({
  selector: "user-dashboard-component",
  imports: [TitleCasePipe, CustomDatePipe, RouterLink],
  host: { class: "w-full px-4 lg:px-15" },
  templateUrl: "./user-dashboard.component.html",
})
export class UserDashboardComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  protected userService = inject(UserService);
  protected materialService = inject(MaterialService);

  private groupsService = inject(GroupsService);
  private attendanceService = inject(AttendanceService);

  groups = signal<GroupInterface[]>([]);

  nextClass = computed<GroupInterface | null>(() => {
    const allGroups = this.groups();
    if (allGroups.length === 0) return null;

    // Obtenemos el día actual (0=Luns, ..., 6=Domingo)
    const today = new Date().getDay() - 1; // Ajusta según tu enum WeekDay
    const now = new Date();
    const currentTime = `${now.getHours()}:${now.getMinutes()}`;

    // Lógica: busca el primer grupo que tenga horario hoy después de 'now'
    // Si no hay más hoy, busca el siguiente grupo en la semana
    return (
      allGroups.find((group) =>
        group.schedules.some((s) => s.weekday >= today),
      ) || allGroups[0]
    );
  });

  attendanceSummary = signal<AttendanceSummary | null>(null);
  loadingGroups = signal(true);
  loadingAttendance = signal(true);

  materiales = toSignal(
    this.materialService.getMateriales().pipe(
      catchError((err) => {
        console.error("Erro cargando material", err);
        return of([]);
      }),
    ),
    { initialValue: [] },
  );

  ngOnInit() {
    this.groupsService
      .get_all_groups()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.groups.set(data);
          this.loadingGroups.set(false);
        },
        error: () => this.loadingGroups.set(false),
      });

    this.attendanceService.getMyAttendance().subscribe({
      next: (records) => {
        this.attendanceSummary.set(this.attendanceService.getSummary(records));
        this.loadingAttendance.set(false);
      },
      error: () => this.loadingAttendance.set(false),
    });
  }
}
