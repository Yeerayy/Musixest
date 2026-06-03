import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

import { UserService } from "../../../../features/user/user.service";
import { Role } from "../../../../core/enums/role.enum";

@Component({
  selector: "footer-desktop",
  imports: [RouterLink],
  templateUrl: "./footer-desktop.component.html",
})
export class FooterDesktopComponent {
  userService = inject(UserService);
  role = Role;
}
