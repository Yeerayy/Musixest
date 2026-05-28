import { Component, DestroyRef, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { GroupsService } from "../../../../core/services/groups/groups.service";
import { UsersService } from "../../../../core/services/users/users.service";
import { UserInterface } from "../../../../core/services/users/user.interface";
import { Role } from "../../../../core/enums/role.enum";
import {
  CreateGroupPayload,
  GroupScheduleInterface,
} from "../../../../core/services/groups/group.interface";

@Component({
  selector: "create-groups-component",
  imports: [FormsModule, RouterLink],
  templateUrl: "./create-groups.component.html",
})
export class CreateGroupsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private groupsService = inject(GroupsService);
  private usersService = inject(UsersService);

  teachers = signal<UserInterface[]>([]);
  schedules = signal<GroupScheduleInterface[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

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
          this.teachers.set(
            users.filter(
              (u) => u.role === Role.Teacher || u.role === Role.Admin,
            ),
          );
        },
        error: (err) => console.error("Erro cargando profesores:", err),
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

  onSubmit() {
    this.loading.set(true);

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

    this.groupsService.post_group(payload).subscribe({
      next: () => {
        this.success.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        console.error("Detalle do erro do backend:", err.error);
        this.error.set("Erro ó crear o grupo. Revisa os horarios.");
        this.loading.set(false);
      },
    });
  }
}
