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

import { GroupsService } from "../../../../core/services/groups.service";
import { GroupInterface } from "../../../group/group.interface";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { CustomDatePipe } from "../../../../core/pipes/custom-date.pipe";
import { UsersService } from "../../../../core/services/users.service";
import { EnrollmentsService } from "../../../../enrollment/enrollment.service";
import { UserInterface } from "../../../user/user.interface";

@Component({
  selector: "view-groups-component",
  imports: [RouterLink, TitleCasePipe, FormsModule, CustomDatePipe],
  templateUrl: "./view-groups.component.html",
})
export class ViewGroupsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private groupsService = inject(GroupsService);
  private usersService = inject(UsersService);
  private enrollmentsService = inject(EnrollmentsService);

  managingGroup = signal<GroupInterface | null>(null);
  groupStudents = signal<
    { id: string; student: string; student_name: string }[]
  >([]);
  allStudents = signal<UserInterface[]>([]);
  selectedStudentId = signal<string>("");
  isManaging = signal(false);
  enrolling = signal(false);
  unenrolling = signal<string | null>(null);
  manageError = signal<string | null>(null);

  groups = signal<GroupInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeTeacher = signal<string | null>(null);

  editingGroup = signal<GroupInterface | null>(null);
  isSaving = signal(false);

  editForm = {
    name: "",
    subject: "",
    classroom: "",
    teacher: "",
    is_active: true,
  };

  teachers = computed(() => {
    const seen = new Set<string>();
    return this.groups()
      .map((g) => ({ ...g.teacher_info, id: g.teacher }))
      .filter((t) => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
  });

  showInactive = signal(false);

  filteredGroups = computed(() => {
    let list = this.groups();

    const teacher = this.activeTeacher();
    if (teacher) {
      list = list.filter((g) => g.teacher === teacher);
    }

    if (!this.showInactive()) {
      list = list.filter((g) => g.is_active);
    }

    return list;
  });

  toggleInactive() {
    this.showInactive.update((val) => !val);
  }

  setTeacher(id: string | null) {
    this.activeTeacher.set(id);
  }

  ngOnInit() {
    this.groupsService
      .get_all_groups()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.groups.set(data);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set("Erro ao cargar os grupos.");
          this.loading.set(false);
          console.error(err);
        },
      });
  }

  deleteGroup(id: string, name: string) {
    if (
      confirm(
        `Estás seguro de que desexas eliminar o grupo "${name}"? Borraranse tamén os seus horarios e matrículas.`,
      )
    ) {
      this.groupsService.delete_group(id).subscribe({
        next: () => {
          this.groups.update((currentGroups) =>
            currentGroups.filter((g) => g.id !== id),
          );
        },
        error: (err) => {
          this.error.set(
            "Non se puido eliminar o grupo. Comproba a túa conexión.",
          );
          console.error(err);
        },
      });
    }
  }

  openEditModal(group: GroupInterface) {
    this.editingGroup.set(group);
    this.editForm = {
      name: group.name,
      subject: group.subject,
      classroom: group.classroom,
      teacher: group.teacher,
      is_active: group.is_active,
    };
    (
      document.getElementById("edit_group_modal") as HTMLDialogElement
    )?.showModal();
  }

  closeEditModal() {
    this.editingGroup.set(null);
    (document.getElementById("edit_group_modal") as HTMLDialogElement)?.close();
  }

  saveEdit() {
    const group = this.editingGroup();
    if (!group) return;

    this.isSaving.set(true);

    this.groupsService.patch_group(group.id, this.editForm).subscribe({
      next: (updated) => {
        this.groups.update((list) =>
          list.map((g) => (g.id === updated.id ? updated : g)),
        );
        this.isSaving.set(false);
        this.closeEditModal();
      },
      error: (err) => {
        console.error(err);
        this.error.set("Erro ao actualizar o grupo.");
        this.isSaving.set(false);
        this.closeEditModal();
      },
    });
  }

  openManageModal(group: GroupInterface) {
    this.managingGroup.set(group);
    this.manageError.set(null);
    this.selectedStudentId.set("");
    this.isManaging.set(true);
    (
      document.getElementById("manage_students_modal") as HTMLDialogElement
    )?.showModal();

    this.enrollmentsService.getEnrollmentsByGroup(group.id).subscribe({
      next: (data) => this.groupStudents.set(data),
    });

    this.usersService.get_all_users().subscribe({
      next: (users) =>
        this.allStudents.set(users.filter((u) => u.role === "STUDENT")),
    });
  }

  closeManageModal() {
    this.managingGroup.set(null);
    (
      document.getElementById("manage_students_modal") as HTMLDialogElement
    )?.close();
  }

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
          this.enrollmentsService.getEnrollmentsByGroup(group.id).subscribe({
            next: (data) => this.groupStudents.set(data),
          });
        },
        error: (err) => {
          this.enrolling.set(false);
          this.manageError.set(
            err.error?.non_field_errors?.[0] ?? "Erro ao matricular o alumno.",
          );
        },
      });
  }

  unenrollStudent(enrollmentId: string) {
    this.unenrolling.set(enrollmentId);
    this.enrollmentsService.unenrollStudent(enrollmentId).subscribe({
      next: () => {
        this.groupStudents.update((list) =>
          list.filter((e) => e.id !== enrollmentId),
        );
        this.unenrolling.set(null);
      },
      error: () => this.unenrolling.set(null),
    });
  }

  // Computed para evitar mostrar ya matriculados en el select
  availableStudents = computed(() => {
    const enrolled = new Set(this.groupStudents().map((e) => e.student));
    return this.allStudents().filter((u) => !enrolled.has(u.id));
  });
}
