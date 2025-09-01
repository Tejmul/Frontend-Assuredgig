'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Edit, Save, X, MapPin, DollarSign, Briefcase, Plus, Trash2, ExternalLink, FileText, MessageSquare, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import { useRouter } from 'next/navigation';
import { parseFieldErrors } from '@/lib/utils';

interface ProfileData {
  user_name: string;
  email: string;
  phone_number: string;
  profile: {
    bio: string;
    skills: string[];
    hourly_rate: number;
  };
}

interface PortfolioData {
  uuid: string;
  title: string;
  bio: string;
  location: string;
  hourly_rate: number;
  response_time: string;
  links: string;
  skills: Array<{
    name: string;
    level: number;
    category: string;
  }>;
  languages: Array<{
    name: string;
    proficiency: string;
  }>;
  projects: Array<{
    title: string;
    category: string;
    description: string;
    image: string;
    technologies: string[];
    project_url: string;
    completion_date: string;
  }>;
  certifications: Array<{
    name: string;
    organization: string;
    issue_date: string;
    expiry_date: string;
    certificate_url: string;
  }>;
}

interface FieldErrors {
  user_name?: string;
  phone_number?: string;
  'profile.bio'?: string;
  'profile.hourly_rate'?: string;
  general?: string;
}

export default function ProfilePage() {
  const { theme, mounted } = useTheme();
  const { user, fetchUserProfile } = useAuthContext();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [hasPortfolio, setHasPortfolio] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Refresh portfolio data when returning to profile page
  useEffect(() => {
    const handleFocus = () => {
      // Only check if we're not already loading and haven't checked recently
      if (!loading && !hasPortfolio) {
        checkPortfolioStatus();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loading, hasPortfolio]);

  const checkPortfolioStatus = async () => {
    try {
      const portfolioResponse = await axiosInstance.get('/portfolio/my/');
      setPortfolioData(portfolioResponse.data.portfolio);
      setHasPortfolio(true);
    } catch (portfolioErr: any) {
      if (portfolioErr.response?.status === 404) {
        setHasPortfolio(false);
        setPortfolioData(null);
      }
    }
  };

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [success]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/users/profile/');
      
      setProfileData(response.data);
      
      // Check if user has a portfolio
      try {
        const portfolioResponse = await axiosInstance.get('/portfolio/my/');
        setPortfolioData(portfolioResponse.data.portfolio);
        setHasPortfolio(true);
      } catch (portfolioErr: any) {
        if (portfolioErr.response?.status === 404) {
          // Portfolio doesn't exist
          setHasPortfolio(false);
          setPortfolioData(null);
        } else {
          console.error('Failed to check portfolio:', portfolioErr);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch profile:', err);
      const errors = parseFieldErrors(err);
      setFieldErrors({ general: errors.general || 'Failed to load profile data' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profileData) return;
    
    try {
      setSaving(true);
      setFieldErrors({});
      setSuccess('');
      
      // Ensure all required fields are present
      const updateData = {
        user_name: profileData.user_name,
        phone_number: profileData.phone_number || '',
        profile: {
          bio: profileData.profile.bio || '',
          skills: profileData.profile.skills || [],
          hourly_rate: profileData.profile.hourly_rate || 0, // Ensure this is always a number
        }
      };
      
      const response = await axiosInstance.put('/users/profile/', updateData);
      
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      
      // Only refresh user context, which will update the profile data
      await fetchUserProfile();
      await fetchProfileData();
    } catch (err: any) {
      console.error('Profile update error:', err);
      const errors = parseFieldErrors(err);
      setFieldErrors(errors as FieldErrors);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to current user data from context instead of fetching again
    if (user) {
      setProfileData({
        user_name: user.user_name || '',
        email: user.email,
        phone_number: user.phone_number || '',
        profile: {
          bio: user.profile?.bio || '',
          skills: user.profile?.skills || [],
          hourly_rate: user.profile?.hourly_rate || 0,
        }
      });
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && profileData) {
      setProfileData({
        ...profileData,
        profile: {
          ...profileData.profile,
          skills: [...profileData.profile.skills, newSkill.trim()]
        }
      });
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    if (profileData) {
      setProfileData({
        ...profileData,
        profile: {
          ...profileData.profile,
          skills: profileData.profile.skills.filter(skill => skill !== skillToRemove)
        }
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen pt-20 ${theme === 'light' ? 'bg-gray-50' : 'bg-black'}`}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={`min-h-screen pt-20 ${theme === 'light' ? 'bg-gray-50' : 'bg-black'}`}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl shadow-xl ${theme === 'light' ? 'bg-white' : 'bg-neutral-900 border border-gray-600'}`}
          >
            {/* Header */}
            <div className={`p-8 border-b ${theme === 'light' ? 'border-gray-200' : 'border-gray-600'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Profile
                  </h1>
                  <p className={`mt-2 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Manage your account information and preferences
                  </p>
                </div>
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-cyan-500 hover:bg-cyan-600 text-white"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-cyan-500 hover:bg-cyan-600 text-white"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      onClick={handleCancel}
                      variant="secondary"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Error/Success Messages */}
            {fieldErrors.general && (
              <div className="mx-8 mt-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                {fieldErrors.general}
              </div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-8 mt-4 p-4 bg-green-50 border border-green-200 text-green-600 rounded-lg flex items-center justify-between"
              >
                <span>{success}</span>
                <button
                  onClick={() => setSuccess('')}
                  className="text-green-500 hover:text-green-700 ml-2"
                >
                  ✕
                </button>
              </motion.div>
            )}

            {/* Profile Content */}
            <div className="p-8">
              {profileData && (
                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Basic Information */}
                  <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-6">
                      <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Basic Information
                      </h2>
                      
                      <div className="space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Full Name
                          </label>
                          {isEditing ? (
                            <Input
                              value={profileData.user_name}
                              onChange={(e) => setProfileData({...profileData, user_name: e.target.value})}
                              className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                            />
                          ) : (
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                              <span className={theme === 'light' ? 'text-gray-900' : 'text-white'}>{profileData.user_name}</span>
                            </div>
                          )}
                          {fieldErrors.user_name && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.user_name}</p>
                          )}
                        </div>

                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Email
                          </label>
                          <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                            <span className={theme === 'light' ? 'text-gray-900' : 'text-white'}>{profileData.email}</span>
                          </div>
                        </div>

                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Phone Number
                          </label>
                          {isEditing ? (
                            <Input
                              value={profileData.phone_number}
                              onChange={(e) => setProfileData({...profileData, phone_number: e.target.value})}
                              className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                            />
                          ) : (
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                              <span className={theme === 'light' ? 'text-gray-900' : 'text-white'}>{profileData.phone_number || 'Not provided'}</span>
                            </div>
                          )}
                          {fieldErrors.phone_number && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.phone_number}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Professional Information */}
                    <div className="space-y-6">
                      <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                        Professional Information
                      </h2>
                      
                      <div className="space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Bio
                          </label>
                          {isEditing ? (
                            <Textarea
                              value={profileData.profile.bio}
                              onChange={(e) => setProfileData({
                                ...profileData, 
                                profile: {...profileData.profile, bio: e.target.value}
                              })}
                              rows={4}
                              className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                            />
                          ) : (
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                              <span className={theme === 'light' ? 'text-gray-900' : 'text-white'}>
                                {profileData.profile.bio || 'No bio provided'}
                              </span>
                            </div>
                          )}
                          {fieldErrors['profile.bio'] && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors['profile.bio']}</p>
                          )}
                        </div>

                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Hourly Rate ($)
                          </label>
                          {isEditing ? (
                            <Input
                              type="number"
                              value={profileData.profile.hourly_rate}
                              onChange={(e) => setProfileData({
                                ...profileData, 
                                profile: {...profileData.profile, hourly_rate: Number(e.target.value)}
                              })}
                              className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                            />
                          ) : (
                            <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                              <span className={theme === 'light' ? 'text-gray-900' : 'text-white'}>
                                ${profileData.profile.hourly_rate || 0}/hr
                              </span>
                            </div>
                          )}
                          {fieldErrors['profile.hourly_rate'] && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors['profile.hourly_rate']}</p>
                          )}
                        </div>

                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Skills
                          </label>
                          <div className={`p-3 rounded-lg ${theme === 'light' ? 'bg-gray-50' : 'bg-neutral-800'}`}>
                            {isEditing && (
                              <div className="flex gap-2 mb-3">
                                <Input
                                  value={newSkill}
                                  onChange={(e) => setNewSkill(e.target.value)}
                                  onKeyPress={handleKeyPress}
                                  placeholder="Add a new skill"
                                  className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                                />
                                <Button
                                  onClick={addSkill}
                                  size="sm"
                                  className="bg-cyan-500 hover:bg-cyan-600 text-white"
                                >
                                  <Plus className="w-4 h-4" />
                                </Button>
                              </div>
                            )}
                            {profileData.profile.skills && profileData.profile.skills.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {profileData.profile.skills.map((skill, index) => (
                                  <span
                                    key={index}
                                    className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${theme === 'light' ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-900 text-cyan-300'}`}
                                  >
                                    {skill}
                                    {isEditing && (
                                      <button
                                        onClick={() => removeSkill(skill)}
                                        className="hover:text-red-600"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className={theme === 'light' ? 'text-gray-500' : 'text-gray-400'}>
                                No skills added
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions Sidebar */}
                  <div className="space-y-6">
                    <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                      Quick Actions
                    </h2>
                    
                    <div className="space-y-3">
                      <Button
                        onClick={() => router.push('/dashboard/freelancer')}
                        variant="secondary"
                        className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View My Applications
                      </Button>
                      
                      <Button
                        onClick={() => router.push('/dashboard/client')}
                        variant="secondary"
                        className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                      >
                        <Briefcase className="w-4 h-4 mr-2" />
                        View My Gigs
                      </Button>
                      
                      <Button
                        onClick={() => router.push('/contract')}
                        variant="secondary"
                        className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                      >
                        <Award className="w-4 h-4 mr-2" />
                        View Contracts
                      </Button>
                      
                      <Button
                        onClick={() => router.push('/chat')}
                        variant="secondary"
                        className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        My Chats
                      </Button>
                      
                      {/* <Button
                        onClick={() => router.push('/portfolios')}
                        variant="secondary"
                        className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Browse Portfolios
                      </Button> */}
                      
                      {hasPortfolio ? (
                        <>
                          <Button
                            onClick={() => router.push('/portfolio/my/')}
                            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            View My Portfolio
                          </Button>
                          <Button
                            onClick={() => router.push('/portfolios/edit')}
                            variant="secondary"
                            className={`w-full justify-start ${theme === 'light' ? 'border-gray-300 hover:bg-gray-50' : 'border-gray-600 hover:bg-neutral-800'}`}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Portfolio
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => router.push('/portfolios/create')}
                          className="w-full bg-cyan-500 hover:bg-cyan-600 text-white"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Portfolio
                        </Button>
                      )}
                      

                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
} 