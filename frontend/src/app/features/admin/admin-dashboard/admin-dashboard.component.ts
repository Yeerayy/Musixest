import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { UserService } from "../../user/user.service";
import { TitleCasePipe } from "@angular/common";

@Component({
  selector: "admin-dashboard",
  imports: [RouterLink, TitleCasePipe],
  host: { class: "w-full" },
  templateUrl: "./admin-dashboard.component.html",
})
export class AdminDashboardComponent {
  user = inject(UserService).user;
}
