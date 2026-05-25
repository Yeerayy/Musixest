import { Component, inject } from "@angular/core";
import { UsersService } from "../../../core/users/users.service";
import { GroupsService } from "../../../core/groups/groups.service";

@Component({
  selector: "admin-dashboard",
  imports: [],
  templateUrl: "./admin-dashboard.component.html",
})
export class AdminDashboardComponent {
  usersService = inject(UsersService);
  groupsService = inject(GroupsService);

  get_all_users() {
    this.usersService.get_all_users().subscribe({
      next: () => {},
    });
  }
}
