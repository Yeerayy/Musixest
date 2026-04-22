export interface GroupInterface {
    id: number;
    name: string;
    subject: string;
    classroom: string;
    schedule: string;
    is_active: boolean;
    teacher: number;
    students: number[];
}
