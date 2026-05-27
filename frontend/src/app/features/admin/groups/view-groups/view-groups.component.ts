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

import { GroupsService } from "../../../../core/groups/groups.service";
import { GroupInterface } from "../../../../core/groups/group.interface";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

@Component({
  selector: "view-groups-component",
  imports: [RouterLink, TitleCasePipe],
  templateUrl: "./view-groups.component.html",
})
export class ViewGroupsComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  private groupsService = inject(GroupsService);

  groups = signal<GroupInterface[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  activeTeacher = signal<string | null>(null);

  // Extrae docentes únicos dos grupos cargados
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
    const teacher = this.activeTeacher();
    if (!teacher) return this.groups();
    return this.groups().filter((g) => g.teacher === teacher);
  });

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
}
