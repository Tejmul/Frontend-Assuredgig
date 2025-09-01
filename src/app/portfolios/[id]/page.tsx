'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import PortfolioDisplay from '@/components/PortfolioDisplay';
import { Portfolio, PortfolioCertification } from '../types/portfolio';
import ChatButton from '@/components/ChatButton';

export default function PortfolioDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const { user, isAuthenticated } = useAuthContext();
  
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwner = Boolean(portfolio && user && portfolio.user.uuid === user.uuid);
  
  // Convert Portfolio to PortfolioData format expected by PortfolioDisplay
  const portfolioData = portfolio ? {
    ...portfolio,
    user: {
      ...portfolio.user,
      profile: portfolio.user.profile ? {
        ...portfolio.user.profile,
        bio: portfolio.user.profile.bio || '',
        hourly_rate: portfolio.user.profile.hourly_rate || 0,
      } : {
        bio: '',
        hourly_rate: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    }
  } : null;
  const fetchPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/portfolio/${params.id}/`);
      setPortfolio(response.data.portfolio);
    } catch (err: any) {
      console.error('Failed to fetch portfolio:', err);
      setError(err.response?.data?.error || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (params.id) {
      fetchPortfolio();
    }
  }, [params.id, fetchPortfolio]);

  
 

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
                Loading portfolio...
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
                onClick={() => router.back()} 
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      {portfolioData && (
        <PortfolioDisplay
          portfolio={portfolioData}
          isOwner={isOwner}
          showBackButton={true}
          onEdit={isOwner ? handleEditPortfolio : undefined}
          onDelete={isOwner ? handleDeletePortfolio : undefined}
          onChat={!isOwner ? portfolioData.user.id : undefined}
        />
      )}
    </>
  );
} 