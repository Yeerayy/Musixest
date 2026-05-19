import { Component, inject } from "@angular/core";
import { AsyncPipe, TitleCasePipe } from "@angular/common";
import { AuthService } from "../../core/services/auth.service";
import { MaterialService } from "../../features/material/material.service";
import { RouterLink } from "@angular/router";

@Component({
  selector: "home-component",
  imports: [TitleCasePipe, AsyncPipe, RouterLink],
  host: { class: "w-full px-15" },
  templateUrl: "./home.component.html",
})
export class HomeComponent {
  authService = inject(AuthService);
  materiales = inject(MaterialService).getMateriales();
}
