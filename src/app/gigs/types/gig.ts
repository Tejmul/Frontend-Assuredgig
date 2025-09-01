export interface User {
  id: number;
  uuid: string;
  email: string;
  user_name: string;
  phone_number?: string;
  verified: boolean;
  date_joined: string;
  profile?: {
    profile_picture?: string;
    bio?: string;
    skills?: string[];
    hourly_rate?: number;
    created_at: string;
    updated_at: string;
  };
}

export interface Gig {
  uuid: string;
  client: User;
  client_name: string;
  title: string;
  role: string;
  description: string;
  category?: string;
  budget: number;
  project_type: 'fixed' | 'hourly';
  duration?: string;
  skills_required: string[] | string;
  location?: string;
  difficulty?: 'beginner' | 'intermediate' | 'expert';
  verified: boolean;
  featured: boolean;
  deadline?: string;
  status: 'open' | 'closed';
  created_at: string;
  updated_at: string;
}

export interface Application {
  application_id: number;
  gig_id: string;
  freelancer: User;
  description: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'FINISHED';
  created_at: string;
  gig?: Gig;
  contract?: {
    uuid: string;
  };
} 
