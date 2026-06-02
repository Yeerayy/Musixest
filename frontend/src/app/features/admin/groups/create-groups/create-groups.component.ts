import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
  computed,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { TitleCasePipe } from "@angular/common";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { forkJoin, of, switchMap } from "rxjs";

import {
  CreateGroupPayload,
  GroupScheduleInterface,
} from "../../../group/group.interface";
import { GroupsService } from "../../../../core/services/groups.service";
import { UsersService } from "../../../../core/services/users.service";
import { EnrollmentsService } from "../../../../enrollment/enrollment.service";
import { UserInterface } from "../../../user/user.interface";
import { Role } from "../../../../core/enums/role.enum";

@Component({
  selector: "create-groups-component",
  imports: [FormsModule, RouterLink, TitleCasePipe],
  templateUrl: "./create-groups.component.html",
})
export class CreateGroupsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private groupsService = inject(GroupsService);
  private usersService = inject(UsersService);
  private enrollmentsService = inject(EnrollmentsService);

  allUsers = signal<UserInterface[]>([]);
  teachers = signal<UserInterface[]>([]);
  schedules = signal<GroupScheduleInterface[]>([]);
  selectedStudents = signal<UserInterface[]>([]);
  selectedStudentId = signal<string>("");

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  availableStudents = computed(() => {
    const selectedIds = new Set(this.selectedStudents().map((s) => s.id));
    return this.allUsers().filter(
      (u) => u.role === Role.Student && !selectedIds.has(u.id),
    );
  });

  form = {
    name: "",
    subject: "",
    classroom: "",
    teacher: "",
    is_active: true,
  };

  tempSchedule = {
    weekday: 0,
    start_time: "16:00",
    end_time: "17:00",
  };

  private getWeekdayName(weekday: number): string {
    const weekdays = [
      "Luns",
      "Martes",
      "Mércores",
      "Xoves",
      "Venres",
      "Sábado",
      "Domingo",
    ];
    return weekdays[weekday] || "Descoñecido";
  }

  ngOnInit() {
    this.usersService
      .get_all_users()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.allUsers.set(users);
          this.teachers.set(
            users.filter(
              (u) => u.role === Role.Teacher || u.role === Role.Admin,
            ),
          );
        },
        error: (err) => console.error("Erro cargando usuarios:", err),
      });
  }

  addSchedule() {
    const newSchedule: GroupScheduleInterface = {
      id: crypto.randomUUID(),
      weekday: Number(this.tempSchedule.weekday),
      weekday_name: this.getWeekdayName(Number(this.tempSchedule.weekday)),
      start_time: this.tempSchedule.start_time,
      end_time: this.tempSchedule.end_time,
    };
    this.schedules.update((list) => [...list, newSchedule]);
  }

  removeSchedule(index: number) {
    this.schedules.update((list) => list.filter((_, i) => i !== index));
  }

  addStudent() {
    const id = this.selectedStudentId();
    if (!id) return;
    const student = this.allUsers().find((u) => u.id === id);
    if (!student) return;
    this.selectedStudents.update((list) => [...list, student]);
    this.selectedStudentId.set("");
  }

  removeStudent(id: string) {
    this.selectedStudents.update((list) => list.filter((s) => s.id !== id));
  }

  onSubmit() {
    this.loading.set(true);
    this.error.set(null);

    const normalizedSchedules = this.schedules().map((s) => ({
      ...s,
      start_time:
        s.start_time.length === 5 ? `${s.start_time}:00` : s.start_time,
      end_time: s.end_time.length === 5 ? `${s.end_time}:00` : s.end_time,
    }));

    const payload: CreateGroupPayload = {
      name: this.form.name,
      subject: this.form.subject,
      classroom: this.form.classroom,
      teacher: this.form.teacher,
      is_active: this.form.is_active,
      schedules: normalizedSchedules,
    };

    this.groupsService
      .post_group(payload)
      .pipe(
        switchMap((group) => {
          const students = this.selectedStudents();
          if (students.length === 0) return of(group);
          const enrollments = students.map((s) =>
            this.enrollmentsService.enrollStudent({
              student: s.id,
              group: group.id,
            }),
          );
          return forkJoin(enrollments);
        }),
      )
      .subscribe({
        next: () => {
          this.success.set(true);
          this.loading.set(false);
        },
        error: (err) => {
          console.error(err);
          this.error.set(
            "O grupo creouse pero houbo un erro matriculando algún alumno.",
          );
          this.loading.set(false);
        },
      });
  }
}
