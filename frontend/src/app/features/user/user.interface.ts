import { Role } from "../../core/enums/role.enum";
import { InstrumentInterface } from "../../core/services/instruments/instrument.interface";

export interface UserInterface {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  dark_mode: boolean;
  keep_screen_on: boolean;
  notifications_enabled: boolean;
  is_active: boolean;
  force_password_change: boolean;
  alias?: string;
  avatar_url?: string;
  instrument?: Partial<InstrumentInterface>;
}

export interface CreateUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  dark_mode: boolean;
  keep_screen_on: boolean;
  notifications_enabled: boolean;
  password?: string;
  instrument?: string;
}
