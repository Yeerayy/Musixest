import {
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { FormsModule } from "@angular/forms";

import {
  GroupInterface,
  GroupScheduleInterface,
} from "../../../../group/group.interface";
import { GroupsService } from "../../../../../core/services/groups.service";

@Component({
  selector: "group-modal-component",
  imports: [FormsModule],
  templateUrl: "./group-modal.component.html",
})
export class GroupModalComponent {
  resetModal = viewChild<ElementRef<HTMLDialogElement>>("manageModalRef");

  private groupsService = inject(GroupsService);

  groupUpdated = output<GroupInterface>();
  manageStudents = output<GroupInterface>();

  editingGroup = signal<GroupInterface | null>(null);
  error = signal<string | null>(null);

  teachers = input<{ id: string; first_name: string; last_name: string }[]>([]);

  isSaving = signal(false);

  editForm = {
    name: "",
    subject: "",
    classroom: "",
    teacher: "",
    is_active: true,
    schedules: [] as GroupScheduleInterface[],
  };

  tempEditSchedule = {
    weekday: 0,
    start_time: "16:00",
    end_time: "17:00",
  };

  addEditSchedule() {
    const newSchedule: GroupScheduleInterface = {
      id: crypto.randomUUID(),
      weekday: Number(this.tempEditSchedule.weekday),
      weekday_name: this.getWeekdayName(Number(this.tempEditSchedule.weekday)),
      start_time: this.tempEditSchedule.start_time,
      end_time: this.tempEditSchedule.end_time,
    };
    this.editForm.schedules = [...this.editForm.schedules, newSchedule];
  }

  removeEditSchedule(index: number) {
    this.editForm.schedules = this.editForm.schedules.filter(
      (_, i) => i !== index,
    );
  }

  private getWeekdayName(weekday: number): string {
    const weekdays = [
      "Luns",
      "Martes",
      "Mércores",
      "Xoves",
      "Venres",
      "Sábado",
      "Domingo",
    ];
    return weekdays[weekday] || "Descoñecido";
  }

  saveGroupEdit() {
    const group = this.editingGroup();
    if (!group) return;

    this.isSaving.set(true);

    this.groupsService.patch_group(group.id, this.editForm).subscribe({
      next: (updated) => {
        this.groupUpdated.emit(updated);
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

  openEditModal(group: GroupInterface) {
    this.editingGroup.set(group);
    this.editForm = {
      name: group.name,
      subject: group.subject,
      classroom: group.classroom,
      teacher: group.teacher,
      is_active: group.is_active,
      schedules: group.schedules.map((s) => ({ ...s })),
    };

    this.resetModal()?.nativeElement.showModal();
  }

  closeEditModal() {
    this.editingGroup.set(null);
    this.resetModal()?.nativeElement.close();
  }

  openStudentsModal() {
    const group = this.editingGroup();
    if (!group) return;
    this.manageStudents.emit(group);
    this.resetModal()?.nativeElement.showModal();
  }
}
