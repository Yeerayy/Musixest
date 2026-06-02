import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from "@angular/core";
import { TitleCasePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { filter, switchMap } from "rxjs";

import { CustomDatePipe } from "../../../../core/pipes/custom-date.pipe";
import { UserInteractionService } from "../../../../shared/components/user-interaction/user-interaction.service";
import { GroupsService } from "../../../../core/services/groups.service";
import { GroupInterface } from "../../../group/group.interface";
import { GroupModalComponent } from "../components/group-modal.component/group-modal.component";
import { StudentsModalComponent } from "../components/students-modal/students-modal.component";

@Component({
  selector: "view-groups-component",
  imports: [
    RouterLink,
    TitleCasePipe,
    FormsModule,
    CustomDatePipe,
    GroupModalComponent,
    StudentsModalComponent,
  ],
  templateUrl: "./view-groups.component.html",
})
export class ViewGroupsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private userInteractionService = inject(UserInteractionService);
  private groupsService = inject(GroupsService);

  private groupModal = viewChild.required(GroupModalComponent);
  private studentsModal = viewChild.required(StudentsModalComponent);

  groups = signal<GroupInterface[]>([]);
  error = signal<string | null>(null);
  showInactive = signal(false);
  activeTeacher = signal<string | null>(null);
  loading = signal(true);

  // Computeds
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

  filteredGroups = computed(() => {
    let list = this.groups();
    const teacher = this.activeTeacher();
    if (teacher) list = list.filter((g) => g.teacher === teacher);
    if (!this.showInactive()) list = list.filter((g) => g.is_active);
    return list;
  });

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

  toggleInactive() {
    this.showInactive.update((val) => !val);
  }

  setTeacher(id: string | null) {
    this.activeTeacher.set(id);
  }

  onGroupUpdated(updated: GroupInterface) {
    this.groups.update((list) =>
      list.map((g) => (g.id === updated.id ? updated : g)),
    );
  }

  deleteGroup(id: string, name: string) {
    this.userInteractionService
      .ask(
        "Eliminar Grupo",
        `Está seguro de querer eliminar o grupo "${name}"? Borraranse tamén os seus horarios e matrículas.`,
      )
      .pipe(
        filter((isConfirmed) => isConfirmed === true),
        switchMap(() => this.groupsService.delete_group(id)),
      )
      .subscribe({
        next: () => {
          this.groups.update((currentGroups) =>
            currentGroups.filter((g) => g.id !== id),
          );
        },
        error: () => {
          this.error.set(
            "Non se puido eliminar o grupo. Comproba a túa conexión.",
          );
        },
      });
  }

  openEditModal(group: GroupInterface) {
    this.groupModal().openEditModal(group);
  }

  openManageModal(group: GroupInterface) {
    this.studentsModal().openManageModal(group);
  }
}
