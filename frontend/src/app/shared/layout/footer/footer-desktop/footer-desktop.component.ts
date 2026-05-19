import { Component, inject } from "@angular/core";
import { UserService } from "../../../../features/user/user.service";

@Component({
  selector: "footer-desktop",
  imports: [],
  templateUrl: "./footer-desktop.component.html",
})
export class FooterDesktopComponent {
  userService = inject(UserService);
}
