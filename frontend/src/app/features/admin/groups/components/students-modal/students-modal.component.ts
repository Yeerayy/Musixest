import {
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
  OnInit,
} from "@angular/core";
import { CommonModule, TitleCasePipe } from "@angular/common";

import { filter, forkJoin, switchMap } from "rxjs";

import { GroupInterface } from "../../../../group/group.interface";
import { UserInterface } from "../../../../user/user.interface";
import { UsersService } from "../../../../../core/services/users.service";
import { EnrollmentsService } from "../../../../../enrollment/enrollment.service";
import { UserInteractionService } from "../../../../../shared/components/user-interaction/user-interaction.service";

interface GroupStudent {
  id: string;
  student: string;
  student_name: string;
}

@Component({
  selector: "students-modal-component",
  imports: [CommonModule, TitleCasePipe],
  templateUrl: "./students-modal.component.html",
})
export class StudentsModalComponent implements OnInit {
  resetModal = viewChild<ElementRef<HTMLDialogElement>>("manageModalRef");

  private usersService = inject(UsersService);
  private enrollmentsService = inject(EnrollmentsService);
  private userInteractionService = inject(UserInteractionService);

  allStudents = signal<UserInterface[]>([]);
  managingGroup = signal<GroupInterface | null>(null);
  groupStudents = signal<GroupStudent[]>([]);
  selectedStudentId = signal<string>("");
  selectedEnrollments = signal<Set<string>>(new Set());

  unenrolling = signal<string | null>(null);
  manageError = signal<string | null>(null);

  enrolling = signal(false);
  isManaging = signal(false);
  isBulkUnenrolling = signal(false);

  availableStudents = computed(() => {
    const enrolled = new Set(this.groupStudents().map((e) => e.student));
    return this.allStudents().filter((u) => !enrolled.has(u.id));
  });

  ngOnInit() {
    this.loadAllStudents();
  }

  private loadAllStudents() {
    this.usersService.get_all_users().subscribe({
      next: (users) => {
        this.allStudents.set(users.filter((u) => u.role === "STUDENT"));
      },
      error: (err) => {
        console.error("Error loading students:", err);
      },
    });
  }

  openManageModal(group: GroupInterface) {
    this.managingGroup.set(group);
    this.manageError.set(null);
    this.selectedStudentId.set("");
    this.selectedEnrollments.set(new Set());
    this.isManaging.set(true);

    this.resetModal()?.nativeElement.showModal();

    this.loadGroupStudents(group.id);
  }

  private loadGroupStudents(groupId: string) {
    this.enrollmentsService.getEnrollmentsByGroup(groupId).subscribe({
      next: (data: GroupStudent[]) => {
        const seen = new Set<string>();
        const uniqueData = data.filter((item) => {
          if (seen.has(item.id)) {
            console.warn(
              `Duplicate enrollment detected: ${item.student_name} (${item.id})`,
            );
            return false;
          }
          seen.add(item.id);
          return true;
        });

        this.groupStudents.set(uniqueData);
      },
      error: (err) => {
        console.error("Error loading group students:", err);
        this.manageError.set(
          "Error al cargar los alumnos matriculados. Intenta de nuevo.",
        );
        this.groupStudents.set([]);
      },
    });
  }

  enrollStudent() {
    const group = this.managingGroup();
    const studentId = this.selectedStudentId();

    if (!group || !studentId) {
      this.manageError.set("Debes seleccionar un alumno.");
      return;
    }

    this.enrolling.set(true);
    this.manageError.set(null);

    this.enrollmentsService
      .enrollStudent({ student: studentId, group: group.id })
      .subscribe({
        next: () => {
          this.enrolling.set(false);
          this.selectedStudentId.set("");
          this.loadGroupStudents(group.id);
        },
        error: (err) => {
          this.enrolling.set(false);
          const errorMsg =
            err.error?.non_field_errors?.[0] ||
            err.error?.detail ||
            "Error al matricular el alumno.";
          this.manageError.set(errorMsg);
          console.error("Enrollment error:", err);
        },
      });
  }

  unenrollStudent(enrollmentId: string, studentName: string) {
    this.userInteractionService
      .ask(
        "Eliminar Matrícula",
        `¿Estás seguro de querer eliminar a ${studentName} de este grupo?`,
      )
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => {
          this.unenrolling.set(enrollmentId);
          return this.enrollmentsService.unenrollStudent(enrollmentId);
        }),
      )
      .subscribe({
        next: () => {
          this.groupStudents.update((list) =>
            list.filter((e) => e.id !== enrollmentId),
          );
          this.selectedEnrollments.update((set) => {
            const newSet = new Set(set);
            newSet.delete(enrollmentId);
            return newSet;
          });
          this.unenrolling.set(null);
        },
        error: (err) => {
          console.error("Unenrollment error:", err);
          this.manageError.set("Error al eliminar la matrícula.");
          this.unenrolling.set(null);
        },
      });
  }

  bulkUnenroll() {
    const ids = Array.from(this.selectedEnrollments());

    if (ids.length === 0) {
      this.manageError.set("Debes seleccionar al menos un alumno.");
      return;
    }

    this.userInteractionService
      .ask(
        "Eliminación Múltiple",
        `¿Estás seguro de querer eliminar a ${ids.length} alumnos de este grupo?`,
      )
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => {
          this.isBulkUnenrolling.set(true);
          this.manageError.set(null);
          const requests = ids.map((id) =>
            this.enrollmentsService.unenrollStudent(id),
          );
          return forkJoin(requests);
        }),
      )
      .subscribe({
        next: () => {
          this.groupStudents.update((list) =>
            list.filter((e) => !ids.includes(e.id)),
          );
          this.selectedEnrollments.set(new Set());
          this.isBulkUnenrolling.set(false);
        },
        error: (err) => {
          console.error("Bulk unenrollment error:", err);
          this.manageError.set(
            "Error al eliminar algunas matrículas. Recarga la página para ver el estado actual.",
          );
          this.isBulkUnenrolling.set(false);
        },
      });
  }

  toggleEnrollmentSelection(enrollmentId: string) {
    this.selectedEnrollments.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(enrollmentId)) {
        newSet.delete(enrollmentId);
      } else {
        newSet.add(enrollmentId);
      }
      return newSet;
    });
  }

  toggleAllEnrollments(checked: boolean) {
    if (checked) {
      this.selectedEnrollments.set(
        new Set(this.groupStudents().map((e) => e.id)),
      );
    } else {
      this.selectedEnrollments.set(new Set());
    }
  }

  closeManageModal() {
    this.managingGroup.set(null);
    this.selectedEnrollments.set(new Set());
    this.groupStudents.set([]);
    this.selectedStudentId.set("");
    this.manageError.set(null);
    this.resetModal()?.nativeElement.close();
  }
}
