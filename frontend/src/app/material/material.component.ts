import { Component, inject, signal, OnInit } from "@angular/core";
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
  host: { class: "w-full px-4 lg:px-15" },
})
export class MaterialComponent implements OnInit {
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
  uploadError = signal<string | null>(null);
  uploadSuccess = signal(false);

  uploadForm = {
    title: "",
    groupId: "",
    file: null as File | null,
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

  deleteResource(id: string) {
    this.deleting.set(id);
    this.materialService.deleteResource(id).subscribe({
      next: () => {
        this.materiales.update((list) => list.filter((m) => m.id !== id));
        this.deleting.set(null);
      },
      error: () => this.deleting.set(null),
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.uploadForm.file = input.files?.[0] ?? null;
    // Limpar erro previo ao seleccionar novo arquivo
    this.uploadError.set(null);
  }

  getFileType(): "P" | "M" | null {
    const type = this.uploadForm.file?.type;
    if (type === "application/pdf") return "P";
    // Cubrir tanto audio/mpeg como audio/mp3 por compatibilidade de navegadores
    if (type === "audio/mpeg" || type === "audio/mp3") return "M";
    return null;
  }

  openModal() {
    this.uploadError.set(null);
    this.uploadSuccess.set(false);
    this.uploadForm = { title: "", groupId: "", file: null };
    (document.getElementById("upload_modal") as HTMLDialogElement)?.showModal();
  }

  closeModal() {
    if (this.uploading()) return; // non pechar durante a subida
    (document.getElementById("upload_modal") as HTMLDialogElement)?.close();
  }

  async submitUpload() {
    const { title, groupId, file } = this.uploadForm;
    const fileType = this.getFileType();

    if (!title || !groupId || !file || !fileType) {
      this.uploadError.set("Completa todos os campos cun arquivo PDF ou MP3.");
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
                    // Pechar modal automaticamente tras 1.5s
                    setTimeout(() => this.closeModal(), 1500);
                  },
                  error: () => {
                    this.uploading.set(false);
                    this.uploadError.set("Erro ao rexistrar o recurso.");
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
