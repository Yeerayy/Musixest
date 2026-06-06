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

import { filter, forkJoin, switchMap } from "rxjs";

import { CustomDatePipe } from "../../../../core/pipes/custom-date.pipe";
import { UserInteractionService } from "../../../../shared/components/user-interaction/user-interaction.service";
import { GroupsService } from "../../../../core/services/groups.service";
import { GroupInterface } from "../../../group/group.interface";
import { GroupModalComponent } from "../components/group-modal/group-modal.component";
import { StudentsModalComponent } from "../components/students-modal/students-modal.component";
import { UserInterface } from "../../../user/user.interface";
import { Role } from "../../../../core/enums/role.enum";
import { UsersService } from "../../../../core/services/users.service";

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
  private usersService = inject(UsersService);

  private groupModal = viewChild.required(GroupModalComponent);
  private studentsModal = viewChild.required(StudentsModalComponent);

  groups = signal<GroupInterface[]>([]);
  error = signal<string | null>(null);
  showInactive = signal(false);
  activeTeacher = signal<string | null>(null);
  loading = signal(true);

  teachers = signal<UserInterface[]>([]);

  filteredGroups = computed(() => {
    let list = this.groups();
    const teacher = this.activeTeacher();
    if (teacher) list = list.filter((g) => g.teacher === teacher);
    if (!this.showInactive()) list = list.filter((g) => g.is_active);
    return list;
  });

  ngOnInit() {
    forkJoin({
      groups: this.groupsService.get_all_groups(),
      users: this.usersService.get_all_users(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ groups, users }) => {
          this.groups.set(groups);
          this.teachers.set(users.filter((u) => u.role === Role.Teacher));
          this.loading.set(false);
        },
        error: () => {
          this.error.set("Erro ao cargar os datos.");
          this.loading.set(false);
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
