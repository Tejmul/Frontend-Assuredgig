'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Filter, Eye, Clock, DollarSign, CheckCircle, 
  XCircle, MessageSquare, TrendingUp, Award, Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';
import ChatButton from '@/components/ChatButton';
import { Application } from '@/app/gigs/types/gig';

export default function FreelancerDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);
  
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated } = useAuthContext();

  useEffect(() => {
    fetchFreelancerData();
  }, []);
  useEffect(() => {
    if (mounted && !isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [mounted, isAuthenticated, router]);
  const fetchFreelancerData = async () => {
    try {
      setLoading(true);
      
      // Fetch freelancer's applications
      const response = await axiosInstance.get('/freelancer/applied-gigs/');
      setApplications(response.data.applications || []);
      // Freelancer applications loaded successfully
      
    } catch (err: any) {
      console.error('Failed to fetch freelancer data:', err);
      setError(err.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelApplication = async (applicationId: string) => {
    try {
      await axiosInstance.post('/freelancer/cancel-appl/', {
        application_id: parseInt(applicationId)
      });
      // Refresh data
      fetchFreelancerData();
    } catch (err: any) {
      console.error('Failed to cancel application:', err);
      setError(err.response?.data?.error || 'Failed to cancel application');
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.gig?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.gig?.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || app.status.toLowerCase() === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400';
      case 'ACCEPTED': return 'bg-green-500/10 text-green-400';
      case 'REJECTED': return 'bg-red-500/10 text-red-400';
      case 'FINISHED': return 'bg-blue-500/10 text-blue-400';
      case 'CANCELLED': return 'bg-gray-500/10 text-gray-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4" />;
      case 'ACCEPTED': return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED': return <XCircle className="w-4 h-4" />;
      case 'FINISHED': return <Award className="w-4 h-4" />;
      case 'CANCELLED': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStats = () => {
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'PENDING').length;
    const accepted = applications.filter(app => app.status === 'ACCEPTED').length;
    const finished = applications.filter(app => app.status === 'FINISHED').length;
    const rejected = applications.filter(app => app.status === 'REJECTED').length;
    
    return { total, pending, accepted, finished, rejected };
  };

  const stats = getStats();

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
                  Freelancer Dashboard
                </h1>
                <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Track your applications and active projects
                </p>
              </div>
              <Button
                onClick={() => router.push('/gigs')}
                className={`${theme === 'light' ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}
              >
                Browse Gigs
              </Button>
            </div>
          </div>
        </section>

        {/* Stats Cards */}
        <section className="px-6 w-full mb-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-4 transition-all duration-200 hover:shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className={`w-5 h-5 ${theme === 'light' ? 'text-black' : 'text-white'}`} />
                  <span className={`text-sm ${theme === 'light' ? 'text-black' : 'text-white'}`}>Total</span>
                </div>
                <span className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  {stats.total}
                </span>
              </div>
              <div className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-4 transition-all duration-200 hover:shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className={`w-5 h-5 text-yellow-500`} />
                  <span className={`text-sm ${theme === 'light' ? 'text-black' : 'text-white'}`}>Pending</span>
                </div>
                <span className={`text-2xl font-bold text-yellow-500`}>
                  {stats.pending}
                </span>
              </div>
              <div className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-4 transition-all duration-200 hover:shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className={`w-5 h-5 text-green-500`} />
                  <span className={`text-sm ${theme === 'light' ? 'text-black' : 'text-white'}`}>Accepted</span>
                </div>
                <span className={`text-2xl font-bold text-green-500`}>
                  {stats.accepted}
                </span>
              </div>
              <div className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-4 transition-all duration-200 hover:shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <Award className={`w-5 h-5 text-blue-500`} />
                  <span className={`text-sm ${theme === 'light' ? 'text-black' : 'text-white'}`}>Finished</span>
                </div>
                <span className={`text-2xl font-bold text-blue-500`}>
                  {stats.finished}
                </span>
              </div>
              <div className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-4 transition-all duration-200 hover:shadow-lg`}>
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className={`w-5 h-5 text-red-500`} />
                  <span className={`text-sm ${theme === 'light' ? 'text-black' : 'text-white'}`}>Rejected</span>
                </div>
                <span className={`text-2xl font-bold text-red-500`}>
                  {stats.rejected}
                </span>
              </div>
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
                    placeholder="Search applications..."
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
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="finished">Finished</option>
                <option value="closed">Closed</option>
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

        {/* Applications Grid */}
        <section className="px-6 w-full">
          <div className="max-w-7xl mx-auto">
            {filteredApplications.length === 0 ? (
              <div className={`text-center py-12 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                <p className="text-lg mb-4">No applications found</p>
                <Button
                  onClick={() => router.push('/gigs')}
                  className={`${theme === 'light' ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}
                >
                  Browse Available Gigs
                </Button>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredApplications.map((application) => (
                  <motion.div
                    key={application.application_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-6 transition-all duration-200 hover:shadow-lg`}
                  >
                    {/* Application Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                          {application.gig?.title || 'Gig Title Not Available'}
                        </h3>
                        <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-2`}>
                          {application.gig?.description || 'Description not available'}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Client: {application.gig?.client_name || 'Unknown'}
                          </span>
                          {application.gig?.client?.email && (
                            <span className={`${theme === 'light' ? 'text-gray-500' : 'text-gray-500'}`}>
                              {application.gig.client.email}
                            </span>
                          )}
                          <span className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Budget: ${application.gig?.budget || 'N/A'}
                          </span>
                          <span className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            Type: {application.gig?.project_type || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(application.status)}`}>
                          {application.status}
                        </span>
                        {getStatusIcon(application.status)}
                      </div>
                    </div>

                    {/* Application Details */}
                    <div className="mb-4">
                      <h4 className={`font-semibold mb-2 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        Your Application:
                      </h4>
                      <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-3`}>
                        {application.description}
                      </p>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                        Applied: {new Date(application.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Gig Skills */}
                    {application.gig?.skills_required && (
                      <div className="mb-4">
                        <h4 className={`font-semibold mb-2 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Required Skills:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {Array.isArray(application.gig.skills_required) ? 
                            application.gig.skills_required.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-2 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-gray-100 text-gray-700' : 'bg-gray-700 text-gray-300'}`}
                              >
                                {skill}
                              </span>
                            )) : (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-gray-100 text-gray-700' : 'bg-gray-700 text-gray-300'}`}>
                                {application.gig.skills_required}
                              </span>
                            )
                          }
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                      {application.gig_id && (
                        <Button
                          onClick={() => router.push(`/gigs/${application.gig_id}`)}
                          variant="secondary"
                          size="sm"
                          className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Gig
                        </Button>
                      )}
                      {application.status === 'PENDING' && (
                        <Button
                          onClick={() => handleCancelApplication(application.application_id.toString())}
                          variant="secondary"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Cancel Application
                        </Button>
                      )}
                      {application.status === 'ACCEPTED' && application.gig?.client && (
                        <ChatButton
                          userId={application.gig.client.id}
                          size="sm"
                          variant="secondary"
                          className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                        />
                      )}
                      {application.status === 'ACCEPTED' && (
                        <Button
                          onClick={() => {
                            // Check if the application has a contract
                            if (application.contract && application.contract.uuid) {
                              router.push(`/contract/${application.contract.uuid}`);
                            } else {
                              // If no contract exists yet, maybe navigate to contract creation
                              router.push(`/contract/${application.application_id}/create`);
                            }
                          }}
                          variant="secondary"
                          size="sm"
                          className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                        >
                          <TrendingUp className="w-4 h-4 mr-1" />
                          {application.contract ? 'View Contract' : 'Create Contract'}
                        </Button>
                      )}
                    </div>

                    {/* Application Details Toggle */}
                    <Button
                      onClick={() => setSelectedApplication(selectedApplication === application.application_id.toString() ? null : application.application_id.toString())}
                      variant="secondary"
                      size="sm"
                      className={`w-full mt-4 ${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                    >
                      {selectedApplication === application.application_id.toString() ? 'Hide' : 'Show'} Details
                    </Button>

                    {/* Expanded Details */}
                    {selectedApplication === application.application_id.toString() && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="border-t pt-4 mt-4"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className={`font-semibold mb-2 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Gig Details
                            </h5>
                            <div className="space-y-2 text-sm">
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Duration:</strong> {application.gig?.duration || 'N/A'}
                              </div>
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Deadline:</strong> {application.gig?.deadline ? new Date(application.gig.deadline).toLocaleDateString() : 'N/A'}
                              </div>
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Gig Status:</strong> {application.gig?.status || 'N/A'}
                              </div>
                            </div>
                          </div>
                          <div>
                            <h5 className={`font-semibold mb-2 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Application Details
                            </h5>
                            <div className="space-y-2 text-sm">
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Status:</strong> {application.status}
                              </div>
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Applied:</strong> {new Date(application.created_at).toLocaleString()}
                              </div>
                              <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                <strong>Application ID:</strong> {application.application_id}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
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