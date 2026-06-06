import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from "@angular/core";
import { Router } from "@angular/router";
import { DatePipe, TitleCasePipe } from "@angular/common";

import { CalendarEvent } from "angular-calendar";

import { GroupsService } from "../../core/services/groups.service";
import { GroupStudentWithEnrollment } from "../../attendance/attendance.interface";
import { Role } from "../../core/enums/role.enum";
import { UserService } from "../../features/user/user.service";

interface CalendarEventMeta {
  classroomName: string;
  teacherName: string;
  groupId: string | null;
  studentId: string | null;
  studentName: string | null;
  eventType: "group" | "individual";
  date: string;
}

@Component({
  selector: "calendar-class-modal",
  standalone: true,
  imports: [DatePipe, TitleCasePipe],
  templateUrl: "./calendar-class-modal.component.html",
})
export class CalendarClassModalComponent {
  private groupsService = inject(GroupsService);
  private router = inject(Router);
  private user = inject(UserService).user;

  event = input<CalendarEvent<CalendarEventMeta> | null>(null);

  students = signal<GroupStudentWithEnrollment[]>([]);
  isLoading = signal(false);

  isIndividual = computed(() => {
    return this.event()?.meta?.eventType === "individual";
  });

  isTeacher = () => {
    const role = this.user()?.role;
    return role === Role.Teacher;
  };

  isStudent = () => {
    const role = this.user()?.role;
    return role === Role.Student;
  };

  constructor() {
    effect(() => {
      const currentEvent = this.event();
      if (currentEvent && !this.isIndividual()) {
        this.loadGroupStudents(currentEvent.meta?.groupId || "");
      }
    });
  }

  private loadGroupStudents(groupId: string): void {
    if (!groupId) return;

    this.isLoading.set(true);
    this.groupsService.get_group_students(groupId).subscribe({
      next: (students: GroupStudentWithEnrollment[]) => {
        this.students.set(students);
        this.isLoading.set(false);
      },
      error: () => {
        this.students.set([]);
        this.isLoading.set(false);
      },
    });
  }

  onMarkAttendanceClick(): void {
    const currentEvent = this.event();
    if (!currentEvent) return;

    const params: Record<string, string> = {
      date: currentEvent.meta?.date || "",
    };

    if (this.isIndividual()) {
      params["eventType"] = "individual";
      params["studentId"] = currentEvent.meta?.studentId || "";
    } else {
      params["eventType"] = "group";
      params["groupId"] = currentEvent.meta?.groupId || "";
    }

    const modal = document.getElementById(
      "calendar-class-modal",
    ) as HTMLDialogElement;
    modal?.close();

    this.router.navigate(["/pass-list"], { queryParams: params });
  }

  closeModal(): void {
    const modal = document.getElementById(
      "calendar-class-modal",
    ) as HTMLDialogElement;
    modal?.close();
  }
}
