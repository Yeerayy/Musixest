import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../environment/environment";
import { MaterialInterface } from "./material.interface";
import { Observable } from "rxjs";

@Injectable({ providedIn: "root" })
export class MaterialService {
  private http = inject(HttpClient);

  getMateriales() {
    return this.http.get<MaterialInterface[]>(
      `${environment.apiUrl}/resources/`,
    );
  }

  getPresignedUrl(fileName: string, contentType: string, groupId: string) {
    return this.http.post<{ upload_url: string; s3_key: string }>(
      `${environment.apiUrl}/s3/presigned-url/`,
      { file_name: fileName, content_type: contentType, group_id: groupId },
    );
  }

  uploadToS3(uploadUrl: string, file: File) {
    return this.http.put(uploadUrl, file, {
      headers: { "Content-Type": file.type },
    });
  }

  createResource(
    title: string,
    fileType: "P" | "M",
    s3Key: string,
    groupId: string,
  ) {
    return this.http.post<MaterialInterface>(
      `${environment.apiUrl}/resources/`,
      {
        title,
        file_type: fileType,
        s3_key: s3Key,
        group: groupId,
        is_active: true,
      },
    );
  }

  updateResource(id: string, title: string) {
    return this.http.patch<MaterialInterface>(
      `${environment.apiUrl}/resources/${id}/`,
      { title },
    );
  }

  deleteResource(id: string) {
    return this.http.delete(`${environment.apiUrl}/resources/${id}/`);
  }
}
