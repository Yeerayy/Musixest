import { Component, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TitleCasePipe } from "@angular/common";

import { GroupsService } from "../../../core/services/groups.service";
import { GroupInterface } from "../group.interface";
import { UserInterface } from "../../user/user.interface";
import { AttendanceService } from "../../../attendance/attendance.service";
import { UserService } from "../../user/user.service";
import { PassAttendancePayload } from "../../../attendance/attendance.interface";

@Component({
  selector: "pass-list-component",
  standalone: true,
  imports: [FormsModule, TitleCasePipe],
  templateUrl: "./pass-list.component.html",
})
export class PassListComponent implements OnInit {
  private groupsService = inject(GroupsService);
  private attendanceService = inject(AttendanceService);
  private userService = inject(UserService);

  myGroups = signal<GroupInterface[]>([]);
  selectedGroupId = signal<string>("");
  selectedDate = signal<string>(new Date().toISOString().split("T")[0]);
  students = signal<UserInterface[]>([]);

  attendanceForm = signal<
    Record<string, { status: "PRESENT" | "ABSENT" | "LATE"; notes: string }>
  >({});

  isLoadingGroups = signal(true);
  isLoadingStudents = signal(false);
  isSaving = signal(false);
  message = signal<{ type: "success" | "error"; text: string } | null>(null);

  ngOnInit() {
    const currentUser = this.userService.user();
    this.groupsService.get_all_groups().subscribe({
      next: (groups) => {
        const teacherGroups = groups.filter(
          (g) => g.teacher === currentUser?.id,
        );
        this.myGroups.set(teacherGroups);
        this.isLoadingGroups.set(false);
      },
      error: () => this.isLoadingGroups.set(false),
    });
  }

  onGroupSelect(groupId: string) {
    this.selectedGroupId.set(groupId);
    this.message.set(null);

    if (!groupId) {
      this.students.set([]);
      return;
    }

    this.isLoadingStudents.set(true);
    this.groupsService.get_group_students(groupId).subscribe({
      next: (students) => {
        this.students.set(students);

        const initialForm: Record<string, any> = {};
        students.forEach((s) => {
          initialForm[s.id] = { status: "PRESENT", notes: "" };
        });
        this.attendanceForm.set(initialForm);
        this.isLoadingStudents.set(false);
      },
      error: () => {
        this.message.set({
          type: "error",
          text: "Non se puideron cargar os alumnos deste grupo.",
        });
        this.isLoadingStudents.set(false);
      },
    });
  }

  updateStatus(studentId: string, status: "PRESENT" | "ABSENT" | "LATE") {
    this.attendanceForm.update((form) => ({
      ...form,
      [studentId]: { ...form[studentId], status },
    }));
  }

  saveAttendance() {
    const groupId = this.selectedGroupId();
    const date = this.selectedDate();
    if (!groupId || !date) return;

    this.isSaving.set(true);
    this.message.set(null);

    const payload: PassAttendancePayload[] = this.students().map((student) => ({
      student: student.id,
      group: groupId,
      date: date,
      status: this.attendanceForm()[student.id].status,
      notes: this.attendanceForm()[student.id].notes,
    }));

    this.attendanceService.passList(payload).subscribe({
      next: () => {
        this.message.set({
          type: "success",
          text: "Lista de asistencia rexistrada correctamente!",
        });
        this.isSaving.set(false);
      },
      error: (err) => {
        console.error(err);
        this.message.set({
          type: "error",
          text: "Houbo un erro ao gardar a asistencia. Revisa a conexión.",
        });
        this.isSaving.set(false);
      },
    });
  }
}
