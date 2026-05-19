import { JwtPayload } from "../../core/auth/jwt_payload.interface";
import { UserInterface } from "./user.interface";

export class UserMapper {
  static fromJwtPayload(payload: JwtPayload): UserInterface {
    return {
      id: Number(payload.user_id),
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      role: payload.role,
      dark_mode: payload.dark_mode,
      keep_screen_on: false,
      notifications_enabled: false,
    };
  }
}
