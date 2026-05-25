import { Component, inject } from "@angular/core";
import { AsyncPipe, TitleCasePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MaterialService } from "../material/material.service";
import { UserService } from "../features/user/user.service";

@Component({
  selector: "home-component",
  imports: [TitleCasePipe, AsyncPipe, RouterLink],
  host: { class: "w-full px-15" },
  templateUrl: "./user-dashboard.component.html",
})
export class HomeComponent {
  userService = inject(UserService);
  materiales = inject(MaterialService).getMateriales();
}
