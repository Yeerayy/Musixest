import { Component, inject } from "@angular/core";

import { UserService } from "../user.service";
import { UsersService } from "../../../core/services/users/users.service";
import { RolePipe } from "../../../core/pipes/role.pipe";
import { Role } from "../../../core/enums/role.enum";
import { AuthService } from "../../../core/auth/auth.service";
import { TitleCasePipe } from "@angular/common";

@Component({
  selector: "user-profile-component",
  imports: [RolePipe, TitleCasePipe],
  templateUrl: "./user-profile.component.html",
})
export class UserProfileComponent {
  protected userService = inject(UserService);
  private usersService = inject(UsersService);

  private authService = inject(AuthService);

  user = this.userService.user;
  role = Role;

  userFullName(): string {
    const u = this.user();
    if (!u) return "";
    return `${u.first_name} ${u.last_name}`;
  }

  onThemeChange(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.userService.toggleTheme(isChecked);
  }

  saveUserPreferences() {
    const currentUser = this.user();

    this.usersService
      .patch_user(currentUser!.id, {
        email: currentUser?.email,
        dark_mode: currentUser?.dark_mode,
        keep_screen_on: currentUser?.keep_screen_on,
      })
      .subscribe({
        next: (updatedUser) => {
          this.userService.setUser(updatedUser);
        },
        error: (err) =>
          console.error("Erro salvando as preferencias do usuario: ", err),
      });
  }

  logout() {
    this.authService.logout();
  }
}
