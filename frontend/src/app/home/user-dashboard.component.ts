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
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { catchError, finalize, of } from "rxjs";

import { MaterialService } from "../material/material.service";
import { UserService } from "../features/user/user.service";
import { GroupsService } from "../core/services/groups.service";
import { GroupInterface } from "../features/group/group.interface";
import { CustomDatePipe } from "../core/pipes/custom-date.pipe";
import { MaterialInterface } from "../material/material.interface";
import { Role } from "../core/enums/role.enum";
import { AttendanceService } from "../attendance/attendance.service";
import { AttendanceSummary } from "../attendance/attendance.interface";

@Component({
  selector: "user-dashboard-component",
  imports: [TitleCasePipe, CustomDatePipe, RouterLink],
  host: { class: "w-full px-4 lg:px-15" },
  templateUrl: "./user-dashboard.component.html",
})
export class UserDashboardComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  protected userService = inject(UserService);
  private materialService = inject(MaterialService);
  private attendanceService = inject(AttendanceService);
  private groupsService = inject(GroupsService);

  isStudent = () => {
    const role = this.userService.user()?.role;
    return role === Role.Student;
  };

  isTeacher = () => {
    const role = this.userService.user()?.role;
    return role === Role.Teacher;
  };

  groups = signal<GroupInterface[]>([]);
  materiales = signal<MaterialInterface[]>([]);

  nextClass = computed<GroupInterface | null>(() => {
    const allGroups = this.groups();
    if (allGroups.length === 0) return null;

    const jsDay = new Date().getDay();
    const today = jsDay === 0 ? 6 : jsDay - 1;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayUpcoming = allGroups.find((group) =>
      group.schedules.some((s) => {
        if (s.weekday !== today) return false;
        const [h, m] = s.start_time.split(":").map(Number);
        return h * 60 + m >= currentMinutes;
      }),
    );
    if (todayUpcoming) return todayUpcoming;

    return (
      allGroups.find((group) =>
        group.schedules.some((s) => s.weekday > today),
      ) || allGroups[0]
    );
  });

  attendanceSummary = signal<AttendanceSummary | null>(null);
  loadingAttendance = signal(true);
  loadingGroups = signal(true);
  loadingMaterial = signal(true);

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

    this.attendanceService
      .getMyAttendance()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (records) => {
          this.attendanceSummary.set(
            this.attendanceService.getSummary(records),
          );
          this.loadingAttendance.set(false);
        },
        error: () => this.loadingAttendance.set(false),
      });

    this.materialService
      .getMateriales()
      .pipe(
        catchError((err) => {
          console.error("Erro cargando material", err);
          return of([]);
        }),
        finalize(() => this.loadingMaterial.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => this.materiales.set(data));
  }
}
