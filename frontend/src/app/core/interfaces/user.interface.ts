import { Role } from "../enums/role.enum";

export interface UserInterface {
    refresh: string;
    access: string;
    email: string;
    first_name: string;
    last_name: string;
    role: Role;
    dark_mode: string;
    alias?: string;
    avatar?: string;
}
