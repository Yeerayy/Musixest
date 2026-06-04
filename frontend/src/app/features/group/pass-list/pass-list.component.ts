import { Component, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TitleCasePipe } from "@angular/common";
import { HttpClient } from "@angular/common/http";

import { GroupsService } from "../../../core/services/groups.service";
import { GroupInterface } from "../group.interface";
import { AttendanceService } from "../../../attendance/attendance.service";
import { UserService } from "../../user/user.service";
import {
  GroupStudentWithEnrollment,
  PassListPayload,
} from "../../../attendance/attendance.interface";
import { environment } from "../../../../environment/environment";
import { take } from "rxjs";
import { ActivatedRoute } from "@angular/router";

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
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  myGroups = signal<GroupInterface[]>([]);
  selectedGroupId = signal<string>("");
  selectedDate = signal<string>(new Date().toISOString().split("T")[0]);
  students = signal<GroupStudentWithEnrollment[]>([]);
  activeAcademicYearId = signal<string | null>(null);

  attendanceForm = signal<
    Record<string, { status: "PRESENT" | "ABSENT" | "LATE"; notes: string }>
  >({});

  isLoadingGroups = signal(true);
  isLoadingStudents = signal(false);
  isSaving = signal(false);
  savedKey = signal<string | null>(null);
  message = signal<{ type: "success" | "error"; text: string } | null>(null);

  ngOnInit() {
    const currentUser = this.userService.user();

    this.http
      .get<
        { id: string; is_active: boolean }[]
      >(`${environment.apiUrl}/academic-years/`)
      .subscribe({
        next: (years) => {
          const active = years.find((y) => y.is_active);
          this.activeAcademicYearId.set(active?.id ?? null);
          if (!active) {
            this.message.set({
              type: "error",
              text: "Non hai ningún curso académico activo. Contacta coa administración.",
            });
          }
        },
        error: () => {
          this.message.set({
            type: "error",
            text: "Non se puido cargar o curso académico activo.",
          });
        },
      });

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

    this.route.queryParams.pipe(take(1)).subscribe((params) => {
      if (params["groupId"]) this.onGroupSelect(params["groupId"]);
      if (params["date"]) this.selectedDate.set(params["date"]);
    });
  }

  onGroupSelect(groupId: string) {
    this.selectedGroupId.set(groupId);
    this.message.set(null);
    this.savedKey.set(null);

    if (!groupId) {
      this.students.set([]);
      return;
    }

    this.isLoadingStudents.set(true);
    this.groupsService.get_group_students(groupId).subscribe({
      next: (students: GroupStudentWithEnrollment[]) => {
        this.students.set(students);

        const initialForm: Record<
          string,
          { status: "PRESENT" | "ABSENT" | "LATE"; notes: string }
        > = {};
        students.forEach((s) => {
          initialForm[s.enrollment_id] = { status: "PRESENT", notes: "" };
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

  onDateChange(date: string) {
    this.selectedDate.set(date);
    this.savedKey.set(null);
    this.message.set(null);
  }

  get alreadySaved(): boolean {
    return (
      this.savedKey() === `${this.selectedGroupId()}|${this.selectedDate()}`
    );
  }

  updateStatus(enrollmentId: string, status: "PRESENT" | "ABSENT" | "LATE") {
    this.attendanceForm.update((form) => ({
      ...form,
      [enrollmentId]: { ...form[enrollmentId], status },
    }));
    this.savedKey.set(null);
  }

  saveAttendance() {
    const groupId = this.selectedGroupId();
    const date = this.selectedDate();
    const academicYearId = this.activeAcademicYearId();

    if (!groupId || !date) return;

    if (!academicYearId) {
      this.message.set({
        type: "error",
        text: "Non hai ningún curso académico activo. Non se pode gardar a asistencia.",
      });
      return;
    }

    this.isSaving.set(true);
    this.message.set(null);

    const payload: PassListPayload = {
      group_id: groupId,
      academic_year_id: academicYearId,
      date: date,
      records: this.students().map((student) => ({
        enrollment_id: student.enrollment_id,
        status: this.attendanceForm()[student.enrollment_id].status,
        notes: this.attendanceForm()[student.enrollment_id].notes,
      })),
    };

    this.attendanceService.passList(payload).subscribe({
      next: () => {
        this.savedKey.set(`${groupId}|${date}`);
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
