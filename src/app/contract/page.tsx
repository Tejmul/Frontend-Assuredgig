"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Calendar, MessageSquare, CheckCircle2, Target, Award, Activity, Plus, Clock, AlertCircle, CheckCircle, XCircle, Edit, Eye, Search, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'completed':
      return <CheckCircle2 className="w-4 h-4 text-cyan-500" />;
    case 'pending_client_approval':
    case 'pending_freelancer_approval':
      return <Clock className="w-4 h-4 text-yellow-500" />;
    case 'disputed':
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    case 'cancelled':
    case 'expired':
      return <XCircle className="w-4 h-4 text-gray-500" />;
    case 'draft':
      return <Edit className="w-4 h-4 text-orange-500" />;
    default:
      return <FileText className="w-4 h-4 text-gray-500" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'completed':
      return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400';
    case 'pending_client_approval':
    case 'pending_freelancer_approval':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'disputed':
      return 'bg-red-500/10 text-red-600 dark:text-red-400';
    case 'cancelled':
    case 'expired':
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
    case 'draft':
      return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    default:
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
};

const formatStatus = (status: string) => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export default function ContractsPage() {
  const navigate = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuthContext();
  
  const [contracts, setContracts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      navigate.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, navigate]);

  // Load contracts and stats
  useEffect(() => {
          const fetchContracts = async () => {
        try {
          setLoading(true);
          const params = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {};
          const response = await axiosInstance.get('/contracts/', { params });
          setContracts(response.data.contracts || []);
        } catch (err: any) {
          console.error('Failed to fetch contracts:', err);
          setError(err.response?.data?.error || 'Failed to load contracts');
        } finally {
          setLoading(false);
        }
      };

    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/contracts/stats/');
        setStats(response.data.stats);
      } catch (err: any) {
        console.error('Failed to fetch stats:', err);
      }
    };

    if (isAuthenticated()) {
      fetchContracts();
      fetchStats();
    }
  }, [isAuthenticated, statusFilter]);

  const filterContracts = (contracts: any[], tab: string) => {
    switch (tab) {
      case 'active':
        return contracts.filter(c => c.status === 'active');
      case 'pending':
        return contracts.filter(c => ['pending_client_approval', 'pending_freelancer_approval'].includes(c.status));
      case 'completed':
        return contracts.filter(c => c.status === 'completed');
      case 'drafts':
        return contracts.filter(c => c.status === 'draft');
      case 'disputed':
        return contracts.filter(c => c.status === 'disputed');
      default:
        return contracts;
    }
  };

  const handleContractAction = async (contract: any, action: 'accept' | 'reject' | 'complete') => {
    try {
      switch (action) {
        case 'accept':
          await axiosInstance.post(`/contracts/${contract.uuid}/accept/`);
          setError('');
          break;
        case 'reject':
          await axiosInstance.post(`/contracts/${contract.uuid}/reject/`);
          setError('');
          break;
        case 'complete':
          await axiosInstance.post(`/contracts/${contract.uuid}/complete/`);
          setError('');
          break;
      }
              // Refresh data
        const fetchContracts = async () => {
          try {
            const params = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {};
            const response = await axiosInstance.get('/contracts/', { params });
            setContracts(response.data.contracts || []);
          } catch (err: any) {
            console.error('Failed to fetch contracts:', err);
            setError(err.response?.data?.error || 'Failed to load contracts');
          }
        };
      fetchContracts();
    } catch (err: any) {
      console.error(`Error ${action}ing contract:`, err);
      setError(err.response?.data?.error || `Failed to ${action} contract`);
    }
  };

  if (!mounted || isLoading) {
    return null;
  }

  if (!isAuthenticated()) {
    return null;
  }

  const filteredContracts = filterContracts(contracts, activeTab).filter(contract => 
    (contract.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (contract.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  Contracts
                </h1>
                <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                  Manage your contracts and track progress
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => navigate.push('/contract/select-application')}
                  className={theme === 'light' ? 'bg-cyan-600 hover:bg-cyan-700 text-white' : 'bg-cyan-700 hover:bg-cyan-800 text-white'}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Contract
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Cards */}
        {stats && (
          <section className="px-6 w-full mb-8">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Total Contracts
                    </CardTitle>
                    <FileText className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      {stats.total_contracts}
                    </div>
                  </CardContent>
                </Card>

                <Card className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Active Contracts
                    </CardTitle>
                    <Activity className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      {stats.active_contracts}
                    </div>
                  </CardContent>
                </Card>

                <Card className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Total Earned
                    </CardTitle>
                    <Award className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      {formatCurrency(stats.total_earned)}
                    </div>
                  </CardContent>
                </Card>

                <Card className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'}`}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Pending Approval
                    </CardTitle>
                    <Clock className={`h-4 w-4 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      {stats.pending_approval}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        )}

        {/* Search and Filter */}
        <section className="px-6 w-full mb-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`} />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search contracts..."
                    className={`pl-10 ${theme === 'light' ? 'bg-white border-gray-200 text-black' : 'bg-black border-gray-500 text-white'}`}
                  />
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className={`w-[180px] ${theme === 'light' ? 'bg-white border-gray-400 text-black' : 'bg-gray-800 border-gray-500 text-white'}`}>
                    {statusFilter === 'all' ? 'Filter by Status' : formatStatus(statusFilter)}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-800">
                  <DropdownMenuItem onClick={() => setStatusFilter('all')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    All Status
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('draft')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Draft
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('pending_client_approval')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Pending Client Approval
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('pending_freelancer_approval')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Pending Freelancer Approval
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('active')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Active
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('completed')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Completed
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('disputed')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Disputed
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('cancelled')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Cancelled
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter('expired')} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                    Expired
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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

        {/* Tabs */}
        {/* <section className="px-6 w-full mb-6">
          <div className="max-w-7xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className={`${theme === 'light' ? 'bg-white border border-gray-200' : 'bg-neutral-900 border border-gray-700'}`}>
                <TabsTrigger value="all" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  All
                </TabsTrigger>
                <TabsTrigger value="active" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  Active
                </TabsTrigger>
                <TabsTrigger value="pending" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  Pending
                </TabsTrigger>
                <TabsTrigger value="completed" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  Completed
                </TabsTrigger>
                <TabsTrigger value="drafts" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  Drafts
                </TabsTrigger>
                <TabsTrigger value="disputed" className={`${theme === 'light' ? 'data-[state=active]:bg-black data-[state=active]:text-white' : 'data-[state=active]:bg-white data-[state=active]:text-black'}`}>
                  Disputed
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </section> */}

        {/* Contracts List */}
        <section className="px-6 w-full">
          <div className="max-w-7xl mx-auto">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className={`text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Loading contracts...
                </div>
              </div>
            ) : filteredContracts.length === 0 ? (
              <div className={`text-center py-12 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No contracts found</h3>
                <p>Get started by creating your first contract</p>
              </div>
            ) : (
              <div className="grid gap-6">
                {filteredContracts.map((contract) => (
                  <motion.div
                    key={contract.uuid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'} border rounded-2xl p-6 transition-all duration-200 hover:shadow-lg`}
                  >
                    {/* Contract Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusIcon(contract.status || 'draft')}
                          <h3 className={`text-xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {contract.title || 'Untitled Contract'}
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(contract.status || 'draft')}`}>
                            {formatStatus(contract.status || 'draft')}
                          </span>
                        </div>
                        
                        <p className={`${theme === 'light' ? 'text-gray-700' : 'text-gray-300'} mb-3`}>
                          {(contract.description || '').length > 150 
                            ? `${(contract.description || '').substring(0, 150)}...` 
                            : (contract.description || 'No description available')
                          }
                        </p>
                      </div>
                      <div className={`text-lg font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        {formatCurrency(contract.total_amount || 0, contract.currency || 'USD')}
                      </div>
                    </div>

                    {/* Contract Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        <Calendar className="w-4 h-4 inline mr-1" />
                        Due: {contract.delivery_date ? formatDate(contract.delivery_date) : 'Not set'}
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        <Target className="w-4 h-4 inline mr-1" />
                        Progress: {contract.progress_percentage || 0}%
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        <Award className="w-4 h-4 inline mr-1" />
                        {formatCurrency(contract.total_amount || 0, contract.currency || 'USD')}
                      </div>
                      <div className={`text-sm ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        <MessageSquare className="w-4 h-4 inline mr-1" />
                        {(contract.milestones || []).length} milestones
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => navigate.push(`/contract/${contract.uuid}`)}
                        variant="secondary"
                        size="sm"
                        className={`${theme === 'light' ? 'border-gray-200 text-black hover:bg-gray-100' : 'border-gray-600 text-white hover:bg-gray-800'}`}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      
                      {contract.can_accept && (
                        <Button
                          size="sm"
                          onClick={() => handleContractAction(contract, 'accept')}
                          className={theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}
                        >
                          Accept
                        </Button>
                      )}
                      
                      {contract.can_reject && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleContractAction(contract, 'reject')}
                        >
                          Reject
                        </Button>
                      )}
                      
                      {contract.can_complete && (
                        <Button
                          size="sm"
                          onClick={() => handleContractAction(contract, 'complete')}
                          className={theme === 'light' ? 'bg-cyan-600 hover:bg-cyan-700 text-white' : 'bg-cyan-700 hover:bg-cyan-800 text-white'}
                        >
                          Complete
                        </Button>
                      )}
                    </div>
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