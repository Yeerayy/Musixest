import { JwtPayload } from "../interfaces/jwt_payload.interface";
import { UserInterface } from "../interfaces/user.interface";

export class UserMapper {
  static fromJwtPayload(payload: JwtPayload): UserInterface {
    return {
      id: Number(payload.user_id),
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      role: payload.role,
      dark_mode: payload.dark_mode,
      avatar: payload.avatar,
      keep_screen_on: false,
      notifications_enabled: false,
    };
  }
}
