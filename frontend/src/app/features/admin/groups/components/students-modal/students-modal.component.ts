import {
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { TitleCasePipe } from "@angular/common";

import { filter, forkJoin, switchMap } from "rxjs";

import { GroupInterface } from "../../../../group/group.interface";
import { UserInterface } from "../../../../user/user.interface";
import { UsersService } from "../../../../../core/services/users.service";
import { EnrollmentsService } from "../../../../../enrollment/enrollment.service";
import { UserInteractionService } from "../../../../../shared/components/user-interaction/user-interaction.service";

@Component({
  selector: "students-modal-component",
  imports: [TitleCasePipe],
  templateUrl: "./students-modal.component.html",
})
export class StudentsModalComponent {
  resetModal = viewChild<ElementRef<HTMLDialogElement>>("manageModalRef");

  private usersService = inject(UsersService);
  private enrollmentsService = inject(EnrollmentsService);
  private userInteractionService = inject(UserInteractionService);

  allStudents = signal<UserInterface[]>([]);
  managingGroup = signal<GroupInterface | null>(null);

  groupStudents = signal<
    { id: string; student: string; student_name: string }[]
  >([]);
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

  enrollStudent() {
    const group = this.managingGroup();
    const studentId = this.selectedStudentId();
    if (!group || !studentId) return;

    this.enrolling.set(true);
    this.manageError.set(null);

    this.enrollmentsService
      .enrollStudent({ student: studentId, group: group.id })
      .subscribe({
        next: () => {
          this.enrolling.set(false);
          this.selectedStudentId.set("");

          this.reloadGroupStudents();
        },
        error: (err) => {
          this.enrolling.set(false);
          this.manageError.set(
            err.error?.non_field_errors?.[0] ?? "Erro ao matricular o alumno.",
          );
        },
      });
  }

  private reloadGroupStudents() {
    const group = this.managingGroup();
    if (!group) return;

    this.enrollmentsService.getEnrollmentsByGroup(group.id).subscribe({
      next: (data) => this.groupStudents.set(data),
      error: () => {
        this.manageError.set("Error ao recargar a lista de alumnos");
      },
    });
  }

  unenrollStudent(enrollmentId: string, studentName: string) {
    this.userInteractionService
      .ask(
        "Eliminar Matrícula",
        `Estás seguro de querer eliminar a ${studentName} deste grupo?`,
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
          this.reloadGroupStudents();

          this.selectedEnrollments.update((set) => {
            const newSet = new Set(set);
            newSet.delete(enrollmentId);
            return newSet;
          });
          this.unenrolling.set(null);
        },
        error: () => {
          this.manageError.set("Erro ao eliminar a matrícula.");
          this.unenrolling.set(null);
        },
      });
  }

  bulkUnenroll() {
    const ids = Array.from(this.selectedEnrollments());
    if (ids.length === 0) return;

    this.userInteractionService
      .ask(
        "Eliminación Múltiple",
        `Estás seguro de querer eliminar a ${ids.length} alumnos deste grupo á vez?`,
      )
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => {
          this.isBulkUnenrolling.set(true);
          const requests = ids.map((id) =>
            this.enrollmentsService.unenrollStudent(id),
          );
          return forkJoin(requests);
        }),
      )
      .subscribe({
        next: () => {
          const group = this.managingGroup();
          if (group) {
            this.enrollmentsService.getEnrollmentsByGroup(group.id).subscribe({
              next: (data) => {
                this.groupStudents.set(data);
                this.selectedEnrollments.set(new Set());
                this.isBulkUnenrolling.set(false);
              },
              error: () => {
                this.manageError.set(
                  "Erro ao recargar a lista. Actualiza a páxina para ver o estado real.",
                );
                this.isBulkUnenrolling.set(false);
              },
            });
          }
        },
        error: () => {
          this.manageError.set(
            "Erro ao eliminar algunhas matrículas. Recarga a páxina para ver o estado real.",
          );
          this.isBulkUnenrolling.set(false);
        },
      });
  }

  toggleEnrollmentSelection(id: string) {
    this.selectedEnrollments.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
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

  openManageModal(group: GroupInterface) {
    this.managingGroup.set(group);
    this.manageError.set(null);
    this.selectedStudentId.set("");
    this.isManaging.set(true);
    this.resetModal()?.nativeElement.showModal();

    this.reloadGroupStudents();

    this.usersService.get_all_users().subscribe({
      next: (users) =>
        this.allStudents.set(users.filter((u) => u.role === "STUDENT")),
    });
  }

  closeManageModal() {
    this.managingGroup.set(null);
    this.selectedEnrollments.set(new Set());
    this.resetModal()?.nativeElement.close();
  }
}
