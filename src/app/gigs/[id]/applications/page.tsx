'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, CheckCheck, MessageSquare } from 'lucide-react';
import axiosInstance from '@/lib/axios';
import { useTheme } from '@/context/ThemeContext';
import ChatButton from '@/components/ChatButton';
import Navbar from '@/components/layout/Navbar';
import { Application } from '@/app/gigs/types/gig';

export default function GigApplicationsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingAction, setProcessingAction] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/client/view-gig-appl/', {
          params: { gig_id: id }
        });
        
        setApplications(response.data.applications || []);
      } catch (err: any) {
        console.error('Failed to load applications:', err);
        setError(err.response?.data?.error || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchApplications();
  }, [id]);

  const handleAcceptApplication = async (applicationId: string) => {
    try {
      setProcessingAction(applicationId);
      await axiosInstance.post('/client/accept-appl/', {
        application_id: parseInt(applicationId)
      });
      
      // Refresh applications to get updated statuses
      const response = await axiosInstance.get('/client/view-gig-appl/', {
        params: { gig_id: id }
      });
      
      setApplications(response.data.applications || []);
    } catch (err: any) {
      console.error('Failed to accept application:', err);
      setError(err.response?.data?.error || 'Failed to accept application');
    } finally {
      setProcessingAction(null);
    }
  };

  const handleRejectApplication = async (applicationId: string) => {
    try {
      setProcessingAction(applicationId);
      await axiosInstance.post('/client/reject-appl/', {
        application_id: parseInt(applicationId)
      });
      
      // Refresh applications to get updated statuses
      const response = await axiosInstance.get('/client/view-gig-appl/', {
        params: { gig_id: id }
      });
      
      setApplications(response.data.applications || []);
    } catch (err: any) {
      console.error('Failed to reject application:', err);
      setError(err.response?.data?.error || 'Failed to reject application');
    } finally {
      setProcessingAction(null);
    }
  };



  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-500 text-yellow-900';
      case 'ACCEPTED':
        return 'bg-green-500 text-green-900';
      case 'REJECTED':
        return 'bg-red-500 text-red-900';
      case 'FINISHED':
        return 'bg-blue-500 text-blue-900';
      default:
        return 'bg-gray-500 text-gray-900';
    }
  };

  const getApplicationsByStatus = (status: string) => {
    const filtered = applications.filter(app => app.status === status);
    return filtered;
  };

  const hasAcceptedApplication = applications.some(app => app.status === 'ACCEPTED');

  if (!mounted) return null;

  if (loading) {
    return <div className={`min-h-screen w-full flex items-center justify-center ${theme === 'light' ? 'text-black' : 'text-white'}`}>Loading applications...</div>;
  }
  if (error) {
    return <div className={`min-h-screen w-full flex items-center justify-center ${theme === 'light' ? 'text-red-600' : 'text-red-400'}`}>{error}</div>;
  }

  return (
    <>
    <Navbar />
    <div className={`min-h-screen w-full ${theme === 'light' ? 'bg-white' : 'bg-black'} flex flex-col items-center justify-center py-16`}>
      <div className={`w-full max-w-4xl ${theme === 'light' ? 'bg-white border-gray-200' : 'bg-[#161b22] border-[#23272e]'} border rounded-2xl p-8 shadow-lg`}>
        <div className="flex justify-between items-center mb-8">
          <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} text-center`}>Applications</h1>
          <Button
            onClick={() => router.back()}
            variant="secondary"
            className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
          >
            Back
          </Button>
        </div>

        {applications.length === 0 ? (
          <div className={`text-center ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>No applications yet.</div>
        ) : (
          <div className="space-y-8">
            {/* Pending Applications */}
            {getApplicationsByStatus('PENDING').length > 0 && (
              <div>
                <h2 className={`text-xl font-semibold mb-4 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Pending Applications ({getApplicationsByStatus('PENDING').length})
                </h2>
                <div className="space-y-4">
                  {getApplicationsByStatus('PENDING').map((app) => (
                    <div key={app.application_id} className={`p-6 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-800 border-gray-700'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`font-semibold text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {app.freelancer.user_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mb-1`}>
                            {app.freelancer.email}
                          </p>
                          {app.freelancer.profile?.hourly_rate && (
                            <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'} font-medium`}>
                              💰 ${app.freelancer.profile.hourly_rate}/hour
                            </p>
                          )}
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                            📅 Applied on {new Date(app.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      {app.freelancer.profile?.bio && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            About the freelancer:
                          </h4>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} italic`}>
                            &ldquo;{app.freelancer.profile.bio}&rdquo;
                          </p>
                        </div>
                      )}
                      
                      <div className="mb-4">
                        <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Application:
                        </h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} leading-relaxed`}>
                          {app.description}
                        </p>
                      </div>
                      
                      {app.freelancer.profile?.skills && app.freelancer.profile.skills.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Skills:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {app.freelancer.profile.skills.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-blue-900/20 text-blue-400 border border-blue-800'}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        {!hasAcceptedApplication && (
                          <Button
                            onClick={() => handleAcceptApplication(app.application_id.toString())}
                            disabled={processingAction === app.application_id.toString()}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            {processingAction === app.application_id.toString() ? 'Accepting...' : 'Accept'}
                          </Button>
                        )}
                        <Button
                          onClick={() => handleRejectApplication(app.application_id.toString())}
                          disabled={processingAction === app.application_id.toString()}
                          size="sm"
                          variant="secondary"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          {processingAction === app.application_id.toString() ? 'Rejecting...' : 'Reject'}
                        </Button>
                        <ChatButton
                          userId={app.freelancer.id}
                          size="sm"
                          variant="secondary"
                          className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Accepted Applications */}
            {getApplicationsByStatus('ACCEPTED').length > 0 && (
              <div>
                <h2 className={`text-xl font-semibold mb-4 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Accepted Applications ({getApplicationsByStatus('ACCEPTED').length})
                </h2>
                <div className="space-y-4">
                  {getApplicationsByStatus('ACCEPTED').map((app) => (
                    <div key={app.application_id} className={`p-6 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-800 border-gray-700'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`font-semibold text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {app.freelancer.user_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mb-1`}>
                            {app.freelancer.email}
                          </p>
                          {app.freelancer.profile?.hourly_rate && (
                            <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'} font-medium`}>
                              💰 ${app.freelancer.profile.hourly_rate}/hour
                            </p>
                          )}
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                            📅 Applied on {new Date(app.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      {app.freelancer.profile?.bio && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            About the freelancer:
                          </h4>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} italic`}>
                            &ldquo;{app.freelancer.profile.bio}&rdquo;
                          </p>
                        </div>
                      )}
                      
                      <div className="mb-4">
                        <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Application:
                        </h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} leading-relaxed`}>
                          {app.description}
                        </p>
                      </div>
                      
                      {app.freelancer.profile?.skills && app.freelancer.profile.skills.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Skills:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {app.freelancer.profile.skills.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-blue-900/20 text-blue-400 border border-blue-800'}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <ChatButton
                          userId={app.freelancer.id}
                          size="sm"
                          variant="secondary"
                          className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rejected Applications */}
            {getApplicationsByStatus('REJECTED').length > 0 && (
              <div>
                <h2 className={`text-xl font-semibold mb-4 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Rejected Applications ({getApplicationsByStatus('REJECTED').length})
                </h2>
                <div className="space-y-4">
                  {getApplicationsByStatus('REJECTED').map((app) => (
                    <div key={app.application_id} className={`p-6 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-800 border-gray-700'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`font-semibold text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {app.freelancer.user_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mb-1`}>
                            {app.freelancer.email}
                          </p>
                          {app.freelancer.profile?.hourly_rate && (
                            <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'} font-medium`}>
                              💰 ${app.freelancer.profile.hourly_rate}/hour
                            </p>
                          )}
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                            📅 Applied on {new Date(app.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      {app.freelancer.profile?.bio && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            About the freelancer:
                          </h4>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} italic`}>
                            &ldquo;{app.freelancer.profile.bio}&rdquo;
                          </p>
                        </div>
                      )}
                      
                      <div className="mb-4">
                        <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Application:
                        </h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} leading-relaxed`}>
                          {app.description}
                        </p>
                      </div>
                      
                      {app.freelancer.profile?.skills && app.freelancer.profile.skills.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Skills:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {app.freelancer.profile.skills.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-blue-900/20 text-blue-400 border border-blue-800'}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Finished Applications */}
            {getApplicationsByStatus('FINISHED').length > 0 && (
              <div>
                <h2 className={`text-xl font-semibold mb-4 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Completed Gigs ({getApplicationsByStatus('FINISHED').length})
                </h2>
                <div className="space-y-4">
                  {getApplicationsByStatus('FINISHED').map((app) => (
                    <div key={app.application_id} className={`p-6 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-800 border-gray-700'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`font-semibold text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {app.freelancer.user_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mb-1`}>
                            {app.freelancer.email}
                          </p>
                          {app.freelancer.profile?.hourly_rate && (
                            <p className={`text-sm ${theme === 'light' ? 'text-green-600' : 'text-green-400'} font-medium`}>
                              💰 ${app.freelancer.profile.hourly_rate}/hour
                            </p>
                          )}
                          <p className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                            📅 Applied on {new Date(app.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      {app.freelancer.profile?.bio && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            About the freelancer:
                          </h4>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} italic`}>
                            &ldquo;{app.freelancer.profile.bio}&rdquo;
                          </p>
                        </div>
                      )}
                      
                      <div className="mb-4">
                        <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Application:
                        </h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} leading-relaxed`}>
                          {app.description}
                        </p>
                      </div>
                      
                      {app.freelancer.profile?.skills && app.freelancer.profile.skills.length > 0 && (
                        <div className="mb-4">
                          <h4 className={`text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Skills:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {app.freelancer.profile.skills.map((skill, index) => (
                              <span
                                key={index}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-blue-900/20 text-blue-400 border border-blue-800'}`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    </>
  );
}