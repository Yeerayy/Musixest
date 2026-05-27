import { inject, Injectable } from "@angular/core";

import { GroupsService } from "../../core/groups/groups.service";
import { EnrollmentsService } from "../../enrollment/enrollment.service";

@Injectable({
  providedIn: "root",
})
export class GroupService {
  private groupsService = inject(GroupsService);
  private enrollmentsService = inject(EnrollmentsService);

  assignTeacherToGroup(groupId: string, newTeacherId: string) {
    // Asegúrate de tener una señal de loading/error aquí
    this.groupsService
      .patch_group(groupId, { teacher: newTeacherId })
      .subscribe({
        next: (updatedGroup) => {
          // Actualiza tu señal local de grupos para reflejar el cambio en la UI
          // sin necesidad de recargar la página entera.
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
          // Éxito. Aquí deberías incrementar el student_count del grupo
          // en tu estado local para que la UI se actualice reactivamente.
          console.log("Alumno matriculado con éxito", enrollment);
        },
        error: (err) => {
          // El backend lanzará un 400 si el student_id no es un alumno
          // o si ya está matriculado (unique_together).
          console.error("Fallo al matricular", err);
        },
      });
  }
}
