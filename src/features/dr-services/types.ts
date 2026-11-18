export interface DrService {
  id: number;
  name: string;
  cost: string | number;
  description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface DrServiceInput {
  name: string;
  cost: number;
  description: string;
  image_url: string;
}
