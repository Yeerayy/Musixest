export interface MaterialInterface {
  id: string;
  title: string;
  file_type: "P" | "M";
  s3_key: string;
  secure_url?: string;
  is_active: boolean;
}
