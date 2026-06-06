import type { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: 'Assured Gig - Premium Freelancing Platform',
  description:
    'Assured Gig connects top freelancers and clients in a secure, premium environment with verified talent, flexible work models, and end-to-end project tracking.',
};

export default function HomePage() {
  return <HomePageClient />;
}
