import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

import { UserService } from "../../../../features/user/user.service";

@Component({
  selector: "footer-desktop",
  imports: [RouterLink],
  templateUrl: "./footer-desktop.component.html",
})
export class FooterDesktopComponent {
  userService = inject(UserService);
}
