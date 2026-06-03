import { JwtPayload } from "../../core/auth/jwt_payload.interface";
import { UserInterface } from "./user.interface";

export class UserMapper {
  static fromJwtPayload(payload: JwtPayload): UserInterface {
    return {
      id: payload.user_id,
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      role: payload.role,
      is_active: true,
      keep_screen_on: false,
      instrument_name: payload.instrument_name
        ? { name: payload.instrument_name }
        : undefined,
      notifications_enabled: false,
      force_password_change: payload.force_password_change,
    };
  }
}
