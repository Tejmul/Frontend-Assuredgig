'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import PortfolioDisplay from '@/components/PortfolioDisplay';

interface PortfolioSkill {
  uuid: string;
  name: string;
  category: string;
}

interface PortfolioLanguage {
  uuid: string;
  name: string;
  proficiency: string;
}

interface PortfolioProject {
  uuid: string;
  title: string;
  category: string;
  description: string;
  image: string;
  project_url: string;
  completion_date: string;
}

interface PortfolioReview {
  uuid: string;
  client: {
    user_name: string;
  };
  rating: number;
  comment: string;
  created_at: string;
}

interface PortfolioCertification {
  uuid: string;
  name: string;
  organization: string;
  issue_date: string;
  expiry_date: string;
  certificate_url: string;
}

interface Portfolio {
  uuid: string;
  user: {
    id: number;
    uuid: string;
    email: string;
    user_name: string;
    profile: {
      bio: string;
      hourly_rate: string | number;
    };
  };
  title: string;
  location: string;
  response_time: string;
  is_online: boolean;
  verified: boolean;
  member_since: string;
  completed_projects: number;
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

export default function MyPortfolioPage() {
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const { user, isAuthenticated } = useAuthContext();
  
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/portfolio/my/');
      setPortfolio(response.data.portfolio);
    } catch (err: any) {
      console.error('Failed to fetch portfolio:', err);
      if (err.response?.status === 404) {
        // Portfolio doesn't exist, redirect to create
        router.push('/portfolios/create');
        return;
      }
      setError(err.response?.data?.error || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  }, [router]); // Added router to dependencies

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    fetchPortfolio();
  }, [isAuthenticated, fetchPortfolio, router]); // Added missing dependencies

  const handleEditPortfolio = () => {
    router.push('/portfolios/edit');
  };

  const handleDeletePortfolio = async () => {
    if (confirm('Are you sure you want to delete your portfolio? This action cannot be undone.')) {
      try {
        await axiosInstance.delete('/portfolio/delete/');
        router.push('/profile');
      } catch (err: any) {
        console.error('Failed to delete portfolio:', err);
        alert('Failed to delete portfolio. Please try again.');
      }
    }
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen ${theme === 'light' ? 'bg-gray-50' : 'bg-black'}`}>
          <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
              <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                Loading your portfolio...
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !portfolio) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen ${theme === 'light' ? 'bg-gray-50' : 'bg-black'}`}>
          <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center py-12">
              <p className={`text-red-500 ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>
                {error || 'Portfolio not found'}
              </p>
              <button 
                onClick={() => router.push('/portfolios/create')} 
                className="mt-4 px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
              >
                Create Portfolio
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Convert Portfolio to PortfolioData format expected by PortfolioDisplay
  const portfolioData = portfolio ? {
    ...portfolio,
    user: {
      ...portfolio.user,
      profile: portfolio.user.profile ? {
        ...portfolio.user.profile,
        bio: portfolio.user.profile.bio || '',
        hourly_rate: typeof portfolio.user.profile.hourly_rate === 'string' 
          ? parseFloat(portfolio.user.profile.hourly_rate) || 0 
          : portfolio.user.profile.hourly_rate || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } : {
        bio: '',
        hourly_rate: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    }
  } : null;

  return (
    <>
      <Navbar />
      {portfolioData && (
        <PortfolioDisplay
          portfolio={portfolioData}
          isOwner={true}
          showBackButton={true}
          onEdit={handleEditPortfolio}
          onDelete={handleDeletePortfolio}
        />
      )}
    </>
  );
} 