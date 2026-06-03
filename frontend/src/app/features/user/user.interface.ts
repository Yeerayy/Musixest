import { Role } from "../../core/enums/role.enum";
import { InstrumentInterface } from "../../core/services/instruments/instrument.interface";

export interface UserInterface {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  keep_screen_on: boolean;
  notifications_enabled: boolean;
  is_active: boolean;
  force_password_change: boolean;
  instrument_name?: Partial<InstrumentInterface>;
  alias?: string;
  avatar_url?: string;
}

export interface CreateUserPayload {
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  keep_screen_on: boolean;
  notifications_enabled: boolean;
  password?: string;
  instrument?: string;
}
