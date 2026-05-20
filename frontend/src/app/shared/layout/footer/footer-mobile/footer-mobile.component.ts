import { Component, inject } from "@angular/core";
import { RouterLinkActive, RouterLink } from "@angular/router";
import { IconComponent } from "../../../components/icons/icon.component";
import { NavigationService } from "../../../../core/services/navigation.service";
import { Role } from "../../../../core/enums/role.enum";
import { UserService } from "../../../../features/user/user.service";

@Component({
  selector: "footer-mobile",
  imports: [RouterLinkActive, RouterLink, IconComponent],
  host: { class: "block h-16" },
  templateUrl: "./footer-mobile.component.html",
})
export class FooterMobileComponent {
  navigationLinks = inject(NavigationService).navLinks;
  userService = inject(UserService);
  roles = Role;
}
