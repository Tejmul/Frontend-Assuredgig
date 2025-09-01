'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
export default function ApplyToGigPage() {
  const {theme, mounted} = useTheme();
  const { isAuthenticated, isLoading } = useAuthContext();
  const { id } = useParams();
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [gig, setGig] = useState<any>(null);
  const [gigLoading, setGigLoading] = useState(true);

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, router]);

  useEffect(() => {
    const fetchGig = async () => {
      try {
        setGigLoading(true);
        const response = await axiosInstance.get('/client/get-a-gig', {
          params: { gig_id: id }
        });
        setGig(response.data.gig);
      } catch (err) {
        setGig(null);
      } finally {
        setGigLoading(false);
      }
    };
    if (id) fetchGig();
  }, [id]);

  if (!mounted || isLoading) {
    return null;
  }

  if (!isAuthenticated()) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await axiosInstance.post('/freelancer/apply-gig/', {
        gig_id: id,
        description,
      });
      setMessage('Application submitted!');
      setTimeout(() => router.push(`/gigs/${id}`), 1500);
    } catch (err: any) {
      setMessage(err.response?.data?.error || 'Failed to apply');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Navbar   />
    <div className={theme === 'light' ? 'min-h-screen w-full bg-white flex flex-col items-center justify-center py-16' : 'min-h-screen w-full bg-black flex flex-col items-center justify-center py-16'}>
      <div className={theme === 'light' ? 'w-full max-w-xl bg-white border border-cyan-200 rounded-2xl p-8 shadow-lg' : 'w-full max-w-xl bg-[#161b22] border border-[#23272e] rounded-2xl p-8 shadow-lg'}>
        <h1 className={theme === 'light' ? 'text-3xl font-bold text-cyan-600 mb-8 text-center' : 'text-3xl font-bold text-white mb-8 text-center'}>Apply to this Gig</h1>
        {/* Gig summary */}
        {gigLoading ? (
          <div className="mb-6 text-center text-gray-400">Loading gig info...</div>
        ) : gig ? (
          <div className="mb-6 p-4 rounded-lg border border-cyan-200 bg-cyan-50 dark:bg-[#23272e]">
            <h2 className="text-xl font-bold text-cyan-700 dark:text-cyan-400 mb-1">{gig.title}</h2>
            <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">Client: {gig.client_name}</div>
            <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">{gig.description}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Skills: {Array.isArray(gig.skills_required) ? gig.skills_required.join(', ') : gig.skills_required}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Budget: <span className="font-semibold">${gig.budget}</span> | Deadline: <span className="font-semibold">{gig.deadline}</span>
            </div>
          </div>
        ) : (
          <div className="mb-6 text-center text-red-400">Gig not found.</div>
        )}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <Textarea
            placeholder="Cover Letter"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
            className={theme === 'light' ? 'bg-white border-cyan-200 text-black min-h-[100px]' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc] min-h-[100px]'}
          />
          <Button type="submit" disabled={loading} className={theme === 'light' ? 'w-full bg-gradient-to-r from-cyan-400 to-cyan-500 text-white' : 'w-full bg-gradient-to-r from-cyan-400 to-cyan-500 text-white'}>
            {loading ? 'Submitting...' : 'Submit Application'}
          </Button>
          {message && <div className="text-center text-cyan-600 dark:text-cyan-400">{message}</div>}
        </form>
      </div>
    </div>
    </>
  );
} 