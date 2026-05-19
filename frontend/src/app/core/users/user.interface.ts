import { Role } from "../../core/enums/role.enum";

export interface UserInterface {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  alias?: string;
  role: Role;
  avatar?: string;
  dark_mode: boolean;
  keep_screen_on?: boolean;
  notifications_enabled?: boolean;
  instrument?: string;
}
