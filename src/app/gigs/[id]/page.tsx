'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import { Gig } from '../types/gig';

export default function GigDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [gig, setGig] = useState<Gig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchGig = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/client/get-a-gig`, {
          params: { gig_id: id }
        });
        console.log('Gig data received:', response.data.gig);
        setGig(response.data.gig);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load gig');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchGig();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen w-full flex items-center justify-center text-white">Loading gig...</div>;
  }
  if (error) {
    return <div className="min-h-screen w-full flex items-center justify-center text-red-400">{error}</div>;
  }
  if (!gig) {
    return <div className="min-h-screen w-full flex items-center justify-center text-gray-400">No gig found.</div>;
  }

  // Safe rendering function for skills
  const renderSkills = (skills: string[] | string) => {
    if (Array.isArray(skills)) {
      return skills.join(', ');
    }
    return skills || 'No skills specified';
  };

  function handleApply(): void {
    router.push(`/gigs/${id}/apply`);
  }

  return (
    <>
    <Navbar />
    <div className="min-h-screen w-full bg-black flex flex-col items-center justify-center py-16">
      <div className="w-full max-w-2xl bg-[#161b22] border border-[#23272e] rounded-2xl p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-white mb-4">{gig.title}</h1>
        <p className="text-gray-400 mb-2">Client: {gig.client_name}</p>
        {gig.client.email && (
          <p className="text-gray-500 text-sm mb-2">{gig.client.email}</p>
        )}
        
        {/* Difficulty and Featured Badge */}
        <div className="flex items-center gap-2 mb-4">
          {gig.difficulty && (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              gig.difficulty === 'beginner' 
                ? 'bg-green-500/20 text-green-400' 
                : gig.difficulty === 'intermediate'
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-red-500/20 text-red-400'
            }`}>
              {gig.difficulty.charAt(0).toUpperCase() + gig.difficulty.slice(1)}
            </span>
          )}
          {gig.featured && (
            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-400">
              ⭐ Featured
            </span>
          )}
        </div>
        
        <p className="text-gray-400 mb-4">{gig.description}</p>
        <div className="mb-4">
          <span className="text-indigo-400 font-semibold">Skills:</span>
          <span className="ml-2 text-gray-300">
            {renderSkills(gig.skills_required)}
          </span>
        </div>
        <div className="mb-4 flex flex-wrap gap-4">
          <span className="text-gray-400">Budget: <span className="text-white">${gig.budget}</span></span>
          <span className="text-gray-400">Deadline: <span className="text-white">{gig.deadline}</span></span>
          <span className="text-gray-400">Location: <span className="text-white">{gig.location || 'Remote'}</span></span>
          <span className="text-gray-400">Duration: <span className="text-white">{gig.duration || 'Not specified'}</span></span>
        </div>
        <Button onClick={handleApply} className="w-full bg-gradient-to-r from-indigo-500 to-violet-500 text-white mt-6">Apply for this Gig</Button>
      </div>
    </div>
    </>
  );
} 