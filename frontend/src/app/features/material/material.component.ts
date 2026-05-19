import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MaterialService } from "./material.service";
import { AsyncPipe } from "@angular/common";

@Component({
  selector: "material-component",
  imports: [RouterLink, AsyncPipe],
  templateUrl: "./material.component.html",
})
export class MaterialComponent {
  materiales = inject(MaterialService).getMateriales();
}
