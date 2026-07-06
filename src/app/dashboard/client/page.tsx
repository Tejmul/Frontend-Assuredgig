'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Filter, Eye, Edit, Trash2, Users, 
  Clock, DollarSign, CheckCircle, XCircle, MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';
import {Application, Gig} from '@/app/gigs/types/gig';

// interface Gig {
//   id: string;
//   uuid: string;
//   client_name: string;
//   title: string;
//   description: string;
//   budget: number;
//   project_type: string;
//   duration: string;
//   skills_required: string[];
//   deadline: string;
//   status: string;
//   category?: string;
// }

// interface Application {
//   application_id: number;
//   contract:{
//     uuid: string;
//   }
//   gig:{

//   }
//   freelancer: {
//     uuid: string;
//     user_name: string;
//     email: string;
//     profile: {
//       bio: string;
//       skills: string[];
//       hourly_rate: number;
//     };
//   };
//   description: string;
//   status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'FINISHED';
//   created_at: string;
// }

export default function ClientDashboard() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated } = useAuthContext();

  useEffect(() => {
    fetchClientData();
  }, []);
  useEffect(() => {
    if (mounted && !isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [mounted, isAuthenticated, router]);
  const fetchClientData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's gigs
      const gigsResponse = await axiosInstance.get('/client/get-user-gigs/');
      setGigs(gigsResponse.data.gig || []);
      // User gigs loaded successfully
      
      // Fetch applications for all gigs
      const allApplications: Application[] = [];
      for (const gig of gigsResponse.data.gig || []) {
        try {
          const applicationsResponse = await axiosInstance.get('/client/view-gig-appl/', {
            params: { gig_id: gig.uuid }
          });
          console.log(`Applications for gig ${gig.uuid}:`, applicationsResponse.data);
          if (applicationsResponse.data.applications) {
            allApplications.push(...applicationsResponse.data.applications);
          }
        } catch (err) {
          console.error(`Failed to fetch applications for gig ${gig.uuid}:`, err);
        }
      }
      console.log('Total applications loaded:', allApplications.length);
      setApplications(allApplications);
      
    } catch (err: any) {
      console.error('Failed to fetch client data:', err);
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptApplication = async (applicationId: string) => {
    try {
      await axiosInstance.post('/client/accept-appl/', {
        application_id: parseInt(applicationId)
      });
      // Refresh data
      fetchClientData();
    } catch (err: any) {
      console.error('Failed to accept application:', err);
      setError(err.response?.data?.error || 'Failed to accept application');
    }
  };

  const handleRejectApplication = async (applicationId: string) => {
    try {
      await axiosInstance.post('/client/reject-appl/', {
        application_id: parseInt(applicationId)
      });
      // Refresh data
      fetchClientData();
    } catch (err: any) {
      console.error('Failed to reject application:', err);
      setError(err.response?.data?.error || 'Failed to reject application');
    }
  };

  const handleCloseGig = async (gigUuid: string) => {
    try {
      await axiosInstance.patch('/client/close-gig/', {
        gig_id: gigUuid
      });
      // Refresh data
      fetchClientData();
    } catch (err: any) {
      console.error('Failed to close gig:', err);
      setError(err.response?.data?.error || 'Failed to close gig');
    }
  };



  const filteredGigs = gigs.filter(gig => {
    const matchesSearch = gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         gig.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || gig.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getApplicationsForGig = (gigUuid: string) => {
    return applications.filter(app => app.gig?.uuid === gigUuid);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-500/10 text-green-400';
      case 'close': return 'bg-red-500/10 text-red-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  const getApplicationStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400';
      case 'ACCEPTED': return 'bg-green-500/10 text-green-400';
      case 'REJECTED': return 'bg-red-500/10 text-red-400';
      case 'FINISHED': return 'bg-cyan-500/10 text-cyan-400';
      case 'CANCELLED': return 'bg-gray-500/10 text-gray-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen w-full ${theme === 'light' ? 'bg-gray-100' : 'bg-black'} flex items-center justify-center`}>
          <div className={`text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
            Loading dashboard...
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={`min-h-screen w-full ${theme === 'light' ? 'bg-gray-100' : 'bg-black'} flex flex-col pt-20`}>
        {/* Header */}
        <section className="py-8 px-6 w-full">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                  Client Dashboard
                </h1>
                <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Manage your posted gigs and applications
                </p>
              </div>
              <Button
                onClick={() => router.push('/gigs/new')}
                className={`${theme === 'light' ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}
              >
                <Plus className="w-4 h-4 mr-2" />
                Post New Gig
              </Button>
            </div>
          </div>
        </section>

        {/* Search and Filter */}
        <section className="px-6 w-full mb-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search gigs..."
                    className={`pl-10 ${theme === 'light' ? 'bg-white border-gray-200 text-black' : 'bg-black border-gray-500 text-white'}`}
                  />
                </div>
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className={`px-4 py-2 rounded-md ${theme === 'light' ? 'bg-white border-gray-200 text-black' : 'bg-black border-gray-500 text-white'}`}
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="close">Closed</option>
              </select>
            </div>
          </div>
        </section>

        {/* Error Display */}
        {error && (
          <section className="px-6 w-full mb-4">
            <div className="max-w-7xl mx-auto">
              <div className={`p-4 rounded-lg ${theme === 'light' ? 'bg-red-100 text-red-700' : 'bg-red-900/20 text-red-400'}`}>
                {error}
              </div>
            </div>
          </section>
        )}

        {/* Gigs Grid */}
        <section className="px-6 w-full">
          <div className="max-w-7xl mx-auto">
            {filteredGigs.length === 0 ? (
              <div className={`text-center py-12 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                <p className="text-lg mb-4">No gigs found</p>
                <Button
                  onClick={() => router.push('/gigs/new')}
                  className={`${theme === 'light' ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Post Your First Gig
                </Button>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredGigs.map((gig) => (
                  <motion.div
                    key={gig.uuid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-6 transition-all duration-200 hover:shadow-lg`}
                  >
                    {/* Gig Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                          {gig.title}
                        </h3>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-2`}>
                          {gig.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {Array.isArray(gig.skills_required) ? 
                            gig.skills_required.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-2 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-gray-100 text-gray-700' : 'bg-gray-700 text-gray-300'}`}
                              >
                                {skill}
                              </span>
                            )) : (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-gray-100 text-gray-700' : 'bg-gray-700 text-gray-300'}`}>
                                {gig.skills_required}
                              </span>
                            )
                          }
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(gig.status)}`}>
                          {gig.status}
                        </span>
                        <span className={`text-lg font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          ${gig.budget}
                        </span>
                      </div>
                    </div>

                    {/* Gig Details */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        <DollarSign className="w-4 h-4 inline mr-1" />
                        {gig.project_type}
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        <Clock className="w-4 h-4 inline mr-1" />
                        {gig.duration}
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Deadline: {gig?.deadline ? new Date(gig.deadline).toLocaleDateString() : 'N/A'}
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        <Users className="w-4 h-4 inline mr-1" />
                        {getApplicationsForGig(gig.uuid).length} applications
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Category: {gig.category || 'N/A'}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Button
                        onClick={() => router.push(`/gigs/${gig.uuid}`)}
                        variant="secondary"
                        size="sm"
                        className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button
                        onClick={() => router.push(`/gigs/${gig.uuid}/edit`)}
                        variant="secondary"
                        size="sm"
                        className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      {gig.status === 'open' && (
                        <Button
                          onClick={() => handleCloseGig(gig.uuid)}
                          variant="secondary"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Close
                        </Button>
                      )}
                    </div>



                    {/* View Applications Button */}
                    <Button
                      onClick={() => router.push(`/gigs/${gig.uuid}/applications`)}
                      variant="secondary"
                      size="sm"
                      className={`w-full ${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                    >
                      View Applications ({getApplicationsForGig(gig.uuid).length})
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
} 