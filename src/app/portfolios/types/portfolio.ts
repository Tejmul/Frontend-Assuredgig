import { User } from '@/app/gigs/types/gig';

export interface PortfolioSkill {
  uuid: string;
  name: string;
  category: string;
}

export interface PortfolioLanguage {
  uuid: string;
  name: string;
  proficiency: string;
}

export interface PortfolioProject {
  uuid: string;
  title: string;
  category: string;
  description: string;
  image?: string;
  project_url?: string;
  completion_date?: string;
}

export interface PortfolioReview {
  uuid: string;
  client: {
    user_name: string;
  };
  rating: number;
  comment: string;
  created_at: string;
}

export interface PortfolioCertification {
  uuid: string;
  name: string;
  organization: string;
  issue_date: string ;
  expiry_date?: string;
  certificate_url?: string;
}

export interface Portfolio {
  uuid: string;
  user: User;
  title: string;
  location: string;
  response_time: string;
  is_online: boolean;
  verified: boolean;
  member_since: string;
  // completed_projects: number;
  view_count: number;
  links: string;
  skills: PortfolioSkill[];
  languages: PortfolioLanguage[];
  projects: PortfolioProject[];
  reviews: PortfolioReview[];
  certifications: PortfolioCertification[];
  average_rating: number;
  total_reviews: number;
} 