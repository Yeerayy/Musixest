import { Role } from "../enums/role.enum";

export interface JwtPayload {
    token_type: string;
    exp: number;
    iat: number;
    jti: string;
    user_id: string;
    email: string;
    role: Role;
    first_name: string;
    last_name: string;
    dark_mode: boolean;
    avatar?: string;
}
