"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Calendar, User, DollarSign, CheckCircle, ArrowLeft, 
  Search, Filter, Plus, Clock, Award, Target, X
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Application {
  application_id: number;
  description: string;
  created_at: string;
  status: string;
  gig: {
    id: number;
    uuid: string;
    title: string;
    budget: number;
    duration: string;
    deadline: string;
    client: {
      id: number;
      uuid: string;
      email: string;
      user_name: string;
      phone_number: string;
      verified: boolean;
      date_joined: string;
      profile: {
        profile_picture: string | null;
        bio: string;
        skills: string[];
        hourly_rate: number | null;
        created_at: string;
        updated_at: string;
      };
    };
  };
  freelancer: {
    id: number;
    uuid: string;
    email: string;
    user_name: string;
    phone_number: string;
    verified: boolean;
    date_joined: string;
    profile: {
      profile_picture: string | null;
      bio: string;
      skills: string[];
      hourly_rate: number | null;
      created_at: string;
      updated_at: string;
    };
  };
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export default function SelectApplicationPage() {
  const navigate = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated, isLoading } = useAuthContext();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      navigate.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, navigate]);

  // Load applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get('/contracts/available-applications/');
        setApplications(response.data.applications || []);
      } catch (err: any) {
        console.error('Failed to fetch applications:', err);
        setError(err.response?.data?.error || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated()) {
      fetchApplications();
    }
  }, [isAuthenticated]);

  const filteredAndSortedApplications = applications
    .filter(app => {
      const matchesSearch = (app.gig?.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (app.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (app.gig?.client?.user_name || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        case 'budget':
          return (b.gig?.budget || 0) - (a.gig?.budget || 0);
        case 'title':
          return (a.gig?.title || '').localeCompare(b.gig?.title || '');
        default:
          return 0;
      }
    });

  const handleCreateContract = (application: Application) => {
    navigate.push(`/contract/create?application_id=${application.application_id}`);
  };

  if (!mounted || isLoading) {
    return null;
  }

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <>
      <Navbar />
      <div className={theme === 'light' ? 'min-h-screen w-full bg-gray-100 flex flex-col pt-10' : 'min-h-screen w-full bg-black flex flex-col pt-20'}>
        <section className="py-16 px-6 w-full">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="secondary"
                  onClick={() => navigate.push('/contract')}
                  className={theme === 'light' ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                    Select Application
                  </h1>
                  <p className={`${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    Choose an accepted application to create a contract
                  </p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Total Applications
                  </CardTitle>
                  <FileText className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {applications.length}
                  </div>
                </CardContent>
              </Card>

              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Accepted Applications
                  </CardTitle>
                  <CheckCircle className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {applications.filter(app => app.status === 'accepted').length}
                  </div>
                </CardContent>
              </Card>

              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Average Budget
                  </CardTitle>
                  <DollarSign className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {applications.length > 0 
                      ? formatCurrency(applications.reduce((sum, app) => sum + (app.gig?.budget || 0), 0) / applications.length)
                      : '$0'
                    }
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'} w-4 h-4`} />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search applications..."
                    className={`pl-10 ${theme === 'light' ? 'bg-white border-gray-200 text-black' : 'bg-black border-gray-500 text-white'}`}
                  />
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className={`w-[180px] ${theme === 'light' ? 'bg-white border-gray-200 text-black' : 'bg-black border-gray-500 text-white'}`}>
                    Sort by: {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setSortBy('date')}>Date Applied</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy('budget')}>Budget</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortBy('title')}>Gig Title</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Applications List */}
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredAndSortedApplications.length === 0 ? (
                                  <div className={`text-center py-12 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No applications found</h3>
                  <p>{error || 'No applications match your current filters'}</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredAndSortedApplications.map((application) => (
                    <motion.div
                      key={application.application_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-6 rounded-xl border transition-all duration-200 hover:shadow-lg ${
                        theme === 'light' 
                          ? 'bg-white border-gray-300 hover:border-black' 
                          : 'bg-neutral-900 border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className={`font-semibold text-xl ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {application.gig?.title || 'Untitled Gig'}
                            </h3>
                            <Badge className={application.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'}>
                              {application.status ? application.status.charAt(0).toUpperCase() + application.status.slice(1) : 'Unknown'}
                            </Badge>
                          </div>
                          
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-4`}>
                            <span>Budget: {formatCurrency(application.gig?.budget || 0)}</span>
                          </div>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            <span>Date Applied: {formatDate(application.created_at)}</span>
                          </div>
                          <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            <span>Freelancer: {application.freelancer?.user_name || 'N/A'}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Button
                            onClick={() => handleCreateContract(application)}
                            className={`w-full ${theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'}`}
                          >
                            Create Contract
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => navigate.push(`/application/${application.application_id}`)}
                            className={`w-full ${theme === 'light' ? 'border-gray-300 text-gray-700 hover:bg-gray-100' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}`}
                          >
                            View Application
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}