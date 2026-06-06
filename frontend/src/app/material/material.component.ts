import {
  Component,
  inject,
  signal,
  OnInit,
  viewChild,
  ElementRef,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";

import { catchError, of } from "rxjs";

import { MaterialService } from "./material.service";
import { UserService } from "../features/user/user.service";
import { Role } from "../core/enums/role.enum";
import { GroupsService } from "../core/services/groups.service";
import { GroupInterface } from "../features/group/group.interface";
import { MaterialInterface } from "./material.interface";

@Component({
  selector: "material-component",
  imports: [RouterLink, FormsModule],
  templateUrl: "./material.component.html",
  styleUrl: "./material.component.css",
  host: { class: "w-full px-4 lg:px-15" },
})
export class MaterialComponent implements OnInit {
  uploadModal = viewChild<ElementRef<HTMLDialogElement>>("uploadModalRef");
  editModal = viewChild<ElementRef<HTMLDialogElement>>("editModalRef");
  deleteConfirmModal = viewChild<ElementRef<HTMLDialogElement>>(
    "deleteConfirmModalRef",
  );

  private materialService = inject(MaterialService);
  private userService = inject(UserService);
  private groupsService = inject(GroupsService);

  materiales = signal<MaterialInterface[]>([]);
  user = this.userService.user;

  canUpload = () => {
    const role = this.user()?.role;
    return role === Role.Admin || role === Role.Teacher;
  };

  groups = signal<GroupInterface[]>([]);
  uploading = signal(false);
  deleting = signal<string | null>(null);
  editing = signal<string | null>(null);
  uploadError = signal<string | null>(null);
  uploadSuccess = signal(false);
  editError = signal<string | null>(null);
  editSuccess = signal(false);

  resourceToDelete = signal<string | null>(null);

  uploadForm = {
    title: "",
    groupId: "",
    file: null as File | null,
  };

  editForm = {
    id: "",
    title: "",
  };

  ngOnInit() {
    this.loadMateriales();

    if (this.canUpload()) {
      this.groupsService.get_all_groups().subscribe({
        next: (data) => this.groups.set(data),
      });
    }
  }

  loadMateriales() {
    this.materialService
      .getMateriales()
      .pipe(catchError(() => of([])))
      .subscribe((data) => this.materiales.set(data));
  }

  openDeleteConfirmModal(id: string) {
    this.resourceToDelete.set(id);
    this.deleteConfirmModal()?.nativeElement.showModal();
  }

  closeDeleteConfirmModal() {
    this.resourceToDelete.set(null);
    this.deleteConfirmModal()?.nativeElement.close();
  }

  confirmDelete() {
    const id = this.resourceToDelete();
    if (!id) return;

    this.deleting.set(id);
    this.materialService.deleteResource(id).subscribe({
      next: () => {
        this.materiales.update((list) => list.filter((m) => m.id !== id));
        this.deleting.set(null);
        this.closeDeleteConfirmModal();
      },
      error: () => {
        this.deleting.set(null);
      },
    });
  }

  deleteResource(id: string) {
    this.openDeleteConfirmModal(id);
  }

  openEditModal(material: MaterialInterface) {
    this.editForm = { id: material.id, title: material.title };
    this.editError.set(null);
    this.editSuccess.set(false);
    this.editModal()?.nativeElement.showModal();
  }

  closeEditModal() {
    if (this.editing()) return;
    this.editModal()?.nativeElement.close();
  }

  submitEdit() {
    const { id, title } = this.editForm;

    if (!title || title.trim() === "") {
      this.editError.set("El título no puede estar vacío.");
      return;
    }

    this.editing.set(id);
    this.editError.set(null);

    this.materialService.updateResource(id, title).subscribe({
      next: () => {
        this.materiales.update((list) =>
          list.map((m) => (m.id === id ? { ...m, title } : m)),
        );
        this.editing.set(null);
        this.editSuccess.set(true);
        setTimeout(() => this.closeEditModal(), 1000);
      },
      error: () => {
        this.editing.set(null);
        this.editError.set("Error al actualizar el recurso.");
      },
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.uploadForm.file = input.files?.[0] ?? null;
    this.uploadError.set(null);
  }

  getFileType(): "P" | "M" | null {
    const type = this.uploadForm.file?.type;
    if (type === "application/pdf") return "P";
    if (type === "audio/mpeg" || type === "audio/mp3") return "M";
    return null;
  }

  openModal() {
    this.uploadError.set(null);
    this.uploadSuccess.set(false);
    this.uploadForm = { title: "", groupId: "", file: null };
    this.uploadModal()?.nativeElement.showModal();
  }

  closeModal() {
    if (this.uploading()) return;
    this.uploadModal()?.nativeElement.close();
  }

  async submitUpload() {
    const { title, groupId, file } = this.uploadForm;
    const fileType = this.getFileType();

    if (!title || !groupId || !file || !fileType) {
      this.uploadError.set("Completa todos os campos cun arquivo PDF ou MP3.");
      return;
    }

    const MAX_PDF_SIZE = 10 * 1024 * 1024;
    const MAX_MP3_SIZE = 50 * 1024 * 1024;

    if (fileType === "P" && file.size > MAX_PDF_SIZE) {
      this.uploadError.set("O arquivo PDF non pode superar os 10MB.");
      return;
    }
    if (fileType === "M" && file.size > MAX_MP3_SIZE) {
      this.uploadError.set("O arquivo de audio non pode superar os 50MB.");
      return;
    }

    this.uploading.set(true);
    this.uploadError.set(null);

    this.materialService
      .getPresignedUrl(file.name, file.type, groupId)
      .subscribe({
        next: ({ upload_url, s3_key }) => {
          this.materialService.uploadToS3(upload_url, file!).subscribe({
            next: () => {
              this.materialService
                .createResource(title, fileType, s3_key, groupId)
                .subscribe({
                  next: () => {
                    this.uploading.set(false);
                    this.uploadSuccess.set(true);
                    this.loadMateriales();
                    setTimeout(() => this.closeModal(), 1500);
                  },
                  error: () => {
                    this.uploading.set(false);
                    this.uploadError.set(
                      "Erro ao rexistrar o recurso na base de datos.",
                    );
                  },
                });
            },
            error: () => {
              this.uploading.set(false);
              this.uploadError.set("Erro ao subir o arquivo a S3.");
            },
          });
        },
        error: () => {
          this.uploading.set(false);
          this.uploadError.set(
            "Erro ao obter a URL de subida. Comproba os permisos.",
          );
        },
      });
  }
}
