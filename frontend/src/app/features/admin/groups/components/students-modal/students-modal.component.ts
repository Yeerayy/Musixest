import { Component, signal, effect, inject } from "@angular/core";

import { GroupsService } from "../../../../../core/services/groups.service";

interface GroupStudentWithEnrollment {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  enrollment_id: string;
}

@Component({
  selector: "students-modal-component",
  templateUrl: "./students-modal.component.html",
})
export class StudentsModalComponent {
  private groupsService = inject(GroupsService);

  students = signal<GroupStudentWithEnrollment[]>([]);
  selectedGroupId = signal<string | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const groupId = this.selectedGroupId();
      if (groupId) {
        this.loadStudents(groupId);
      }
    });
  }

  openManageModal(group: any): void {
    this.selectedGroupId.set(group.id);
    this.error.set(null);
  }

  private loadStudents(groupId: string): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.groupsService.get_group_students(groupId).subscribe({
      next: (students: GroupStudentWithEnrollment[]) => {
        const seen = new Set<string>();
        const uniqueStudents = students.filter((student) => {
          if (seen.has(student.enrollment_id)) {
            console.warn(
              `Duplicate student detected: ${student.full_name} (${student.enrollment_id})`,
            );
            return false;
          }
          seen.add(student.enrollment_id);
          return true;
        });

        console.log(
          `Loaded ${students.length} students, ${uniqueStudents.length} after deduplication`,
        );

        this.students.set(uniqueStudents);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error("Error loading students:", err);
        this.error.set("Error al cargar los estudiantes. Intenta de nuevo.");
        this.students.set([]);
        this.isLoading.set(false);
      },
    });
  }

  removeStudent(enrollment_id: string): void {
    const currentStudents = this.students();
    const filtered = currentStudents.filter(
      (s) => s.enrollment_id !== enrollment_id,
    );
    this.students.set(filtered);
  }

  closeModal(): void {
    this.selectedGroupId.set(null);
    this.students.set([]);
    this.error.set(null);
  }
}
