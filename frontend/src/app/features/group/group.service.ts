import { inject, Injectable } from "@angular/core";

import { GroupsService } from "../../core/services/groups/groups.service";
import { EnrollmentsService } from "../../enrollment/enrollment.service";

@Injectable({
  providedIn: "root",
})
export class GroupService {
  private groupsService = inject(GroupsService);
  private enrollmentsService = inject(EnrollmentsService);

  assignTeacherToGroup(groupId: string, newTeacherId: string) {
    this.groupsService
      .patch_group(groupId, { teacher: newTeacherId })
      .subscribe({
        next: (updatedGroup) => {
          console.log("Profesor asignado correctamente", updatedGroup);
        },
        error: (err) => console.error("Error al asignar profesor", err),
      });
  }

  enrollStudentInGroup(groupId: string, studentId: string) {
    this.enrollmentsService
      .enrollStudent({ group: groupId, student: studentId })
      .subscribe({
        next: (enrollment) => {
          console.log("Alumno matriculado con éxito", enrollment);
        },
        error: (err) => {
          console.error("Fallo al matricular", err);
        },
      });
  }
}
