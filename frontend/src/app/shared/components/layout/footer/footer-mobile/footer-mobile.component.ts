import { Component, inject } from "@angular/core";
import { RouterLinkActive, RouterLink } from "@angular/router";
import { NavigationService } from "../../../../../core/services/navigation.service";
import { AuthService } from "../../../../../core/services/auth.service";
import { Role } from "../../../../../core/enums/role.enum";
import { IconComponent } from "../../../ui/icon/icon.component";

@Component({
  selector: "footer-mobile",
  imports: [RouterLinkActive, RouterLink, IconComponent],
  host: { class: "block h-16" },
  templateUrl: "./footer-mobile.component.html",
})
export class FooterMobileComponent {
  navigationLinks = inject(NavigationService).navLinks;
  user = inject(AuthService).user;
  roles = Role;
}
