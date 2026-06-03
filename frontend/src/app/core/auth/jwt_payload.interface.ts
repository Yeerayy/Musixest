import { Role } from "../enums/role.enum";

export interface JwtPayload {
  exp: number;
  user_id: string;
  email: string;
  role: Role;
  first_name: string;
  last_name: string;
  force_password_change: boolean;
  instrument_name?: string;
}
