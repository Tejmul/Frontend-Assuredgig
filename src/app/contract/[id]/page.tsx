"use client";

import React, { useState, useEffect, useCallback} from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, Calendar, MessageSquare, CheckCircle2, Target, Award, Activity, 
  Clock, AlertCircle, CheckCircle, XCircle, Edit, ArrowLeft, User, DollarSign,
  CalendarDays, TrendingUp, AlertTriangle, CheckSquare, Square, Users, 
  FileCheck, FileX, Send, ChevronRight, ChevronDown, History,
  MessageCircle, Shield, Zap
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';
import ChatButton from '@/components/ChatButton';

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'active':
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    case 'completed':
      return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
    case 'pending_client_approval':
    case 'pending_freelancer_approval':
      return <Clock className="w-5 h-5 text-yellow-500" />;
    case 'disputed':
      return <AlertCircle className="w-5 h-5 text-red-500" />;
    case 'cancelled':
    case 'expired':
      return <XCircle className="w-5 h-5 text-gray-500" />;
    case 'draft':
      return <Edit className="w-5 h-5 text-orange-500" />;
    default:
      return <FileText className="w-5 h-5 text-gray-500" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'completed':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case 'pending_client_approval':
    case 'pending_freelancer_approval':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case 'disputed':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    case 'cancelled':
    case 'expired':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    case 'draft':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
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

const formatHistoryEntry = (entry: any, contract: any) => {
  const userName = entry.updated_by?.user_name || 'Unknown user';
  
  switch (entry.update_type) {
    case 'milestone_completed':
      // Get milestone name from the milestone object in the entry
      const milestoneName = entry.milestone?.title || 'Milestone';
      return `"${milestoneName}" marked completed by ${userName}`;
    case 'milestone_approved':
      const approvedMilestoneName = entry.milestone?.title || 'Milestone';
      return `"${approvedMilestoneName}" approved by ${userName}`;
    case 'milestone_rejected':
      const rejectedMilestoneName = entry.milestone?.title || 'Milestone';
      return `"${rejectedMilestoneName}" rejected by ${userName}`;
    case 'draft_approved':
      return `Contract draft approved by ${userName}`;
    case 'draft_rejected':
      return `Contract draft rejected by ${userName}`;
    case 'draft_cancelled':
      return `Contract draft cancelled by ${userName}`;
    case 'contract_created':
      return `Contract created by ${userName}`;
    case 'contract_accepted':
      return `Contract accepted by ${userName}`;
    case 'contract_rejected':
      return `Contract rejected by ${userName}`;
    case 'contract_completed':
      return `Contract marked as completed by ${userName}`;
    case 'progress_update_requested':
      return `Progress update requested by ${userName}`;
    default:
      // Fallback to the original formatting for unknown types
      return `${entry.update_type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} by ${userName}`;
  }
};

const CountdownTimer = ({ date }: { date: string }) => {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    completed: false
  });

  useEffect(() => {
    if (!date) {
      return;
    }
    
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(date).getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          completed: true
        });
        clearInterval(timer);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        completed: false
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [date]);

  if (timeLeft.completed) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-red-500 font-bold text-lg"
      >
        Deadline Expired
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-4"
    >
      <div className="flex flex-col items-center">
        <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{timeLeft.days}</div>
        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Days</div>
      </div>
      <div className="flex flex-col items-center">
        <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{timeLeft.hours}</div>
        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Hours</div>
      </div>
      <div className="flex flex-col items-center">
        <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{timeLeft.minutes}</div>
        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Mins</div>
      </div>
      <div className="flex flex-col items-center">
        <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>{timeLeft.seconds}</div>
        <div className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Secs</div>
      </div>
    </motion.div>
  );
};

const MilestoneCard = ({ 
  milestone, 
  contractUuid, 
  contract,
  onMilestoneAction 
}: { 
  milestone: any; 
  contractUuid: string;
  contract: any;
  onMilestoneAction: () => void;
}) => {
  const { theme } = useTheme();
  const { user } = useAuthContext();

  const handleComplete = async () => {
    try {
      await axiosInstance.post(`/contracts/${contractUuid}/milestones/${milestone.uuid}/complete/`);
      onMilestoneAction();
    } catch (err: any) {
      console.error('Failed to complete milestone:', err);
    }
  };

  const handleApprove = async () => {
    try {
      await axiosInstance.post(`/contracts/${contractUuid}/milestones/${milestone.uuid}/approve/`);
      onMilestoneAction();
    } catch (err: any) {
      console.error('Failed to approve milestone:', err);
    }
  };

  const handleReject = async () => {
    try {
      await axiosInstance.post(`/contracts/${contractUuid}/milestones/${milestone.uuid}/reject/`);
      onMilestoneAction();
    } catch (err: any) {
      console.error('Failed to reject milestone:', err);
    }
  };

  // Check if current user is the freelancer
  const isFreelancer = user?.uuid === contract?.freelancer?.uuid;
  const isClient = user?.uuid === contract?.client?.uuid;

  return (
    <Card className={`${theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'} transition-all duration-200 hover:shadow-lg`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {milestone.status === 'completed' || milestone.status === 'approved' ? (
              <CheckSquare className="w-5 h-5 text-green-500" />
            ) : (
              <Square className="w-5 h-5 text-gray-400" />
            )}
            <CardTitle className={`text-lg ${theme === 'light' ? 'text-black' : 'text-white'}`}>
              {milestone.title}
            </CardTitle>
          </div>
          <Badge className={getStatusColor(milestone.status)}>
            {milestone.status.charAt(0).toUpperCase() + milestone.status.slice(1).replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
          {milestone.description}
        </p>
        
        <div className="flex items-center justify-between text-sm">
          <div className={`flex items-center gap-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
            <Calendar className="w-4 h-4" />
            <span>Due: {formatDate(milestone.due_date)}</span>
          </div>
          <div className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
            {formatCurrency(milestone.amount)}
          </div>
        </div>

        {/* Show Complete button only for freelancer and only for pending/in_progress milestones */}
        {isFreelancer && contract.status === 'active' && (milestone.status === 'pending' || milestone.status === 'in_progress') && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              onClick={handleComplete}
                                className={theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}
            >
              <CheckSquare className="w-4 h-4 mr-1" />
              Complete
            </Button>
          </div>
        )}

        {/* Show Approve and Reject buttons only for client and only for completed milestones */}
        {isClient && contract.status === 'active' && milestone.status === 'completed' && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              onClick={handleApprove}
              className={theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={handleReject}
              className={theme === 'light' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-700 hover:bg-red-800 text-white'}
            >
              <XCircle className="w-4 h-4 mr-1" />
              Reject
            </Button>
          </div>
        )}

        {milestone.status === 'approved' && (
          <div className="flex items-center gap-2 pt-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Approved</span>
          </div>
        )}

        {milestone.status === 'rejected' && (
          <div className="flex items-center gap-2 pt-2 text-red-600">
            <XCircle className="w-4 h-4" />
            <span className="text-sm">Rejected</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function ContractDetailPage() {
  const params = useParams();
  const navigate = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuthContext();
  
  const [contract, setContract] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [showDisputeDialog, setShowDisputeDialog] = useState(false);
  const [disputeData, setDisputeData] = useState({
    title: '',
    type: '',
    description: ''
  });
  const [hasPendingDraft, setHasPendingDraft] = useState(false);
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [progressRequest, setProgressRequest] = useState('');
  const [selectedMilestone, setSelectedMilestone] = useState('');
  const [milestoneUpdate, setMilestoneUpdate] = useState('');

  const contractId = params.id as string;

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      navigate.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, navigate]);

  // Function to load all contract data
  const loadContractData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const [contractResponse, historyResponse] = await Promise.all([
        axiosInstance.get(`/contracts/${contractId}/`),
        axiosInstance.get(`/contracts/${contractId}/history/`)
      ]);
      
      setContract(contractResponse.data.contract);
      setHistory(historyResponse.data.history);
      
      // Check for pending draft
      try {
        await axiosInstance.get(`/contracts/${contractId}/draft/`);
        setHasPendingDraft(true);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setHasPendingDraft(false);
        }
      }
      
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      setError(err.response?.data?.error || 'Failed to load contract');
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  // Load contract and history on mount
  useEffect(() => {
    if (isAuthenticated() && contractId) {
      loadContractData();
    }
  }, [isAuthenticated, contractId, loadContractData]);

  const handleContractAction = async (action: 'accept' | 'reject' | 'complete') => {
    if (!contract) return;

    try {
      switch (action) {
        case 'accept':
          await axiosInstance.post(`/contracts/${contract.uuid}/accept/`);
          setError('');
          break;
        case 'reject':
          if (!rejectReason.trim()) {
            setError("Please provide a reason for rejection");
            return;
          }
          await axiosInstance.post(`/contracts/${contract.uuid}/reject/`, { reason: rejectReason });
          setError('');
          setShowRejectDialog(false);
          setRejectReason('');
          break;
        case 'complete':
          await axiosInstance.post(`/contracts/${contract.uuid}/complete/`);
          setError('');
          break;
      }
      // Refresh all data including draft status
      loadContractData();
    } catch (err: any) {
      console.error(`Error ${action}ing contract:`, err);
      setError(err.response?.data?.error || `Failed to ${action} contract`);
    }
  };

  const handleProgressRequest = async () => {
    if (!progressRequest.trim()) {
      setError("Please provide a message for the progress request");
      return;
    }

    try {
      await axiosInstance.post(`/contracts/${contractId}/request-progress-update/`, {
        request_message: progressRequest
      });
      setMessage('Progress update request sent successfully!');
      setShowProgressDialog(false);
      setProgressRequest('');
    } catch (err: any) {
      console.error('Failed to send progress request:', err);
      setError(err.response?.data?.error || 'Failed to send progress request');
    }
  };

  const handleMilestoneUpdate = async () => {
    if (!selectedMilestone || !milestoneUpdate.trim()) {
      setError("Please select a milestone and provide an update");
      return;
    }

    try {
      // Use the complete endpoint since that's what updates milestone progress
      await axiosInstance.post(`/contracts/${contractId}/milestones/${selectedMilestone}/complete/`, {
        completion_note: milestoneUpdate
      });
      setMessage('Milestone marked as completed successfully!');
      setSelectedMilestone('');
      setMilestoneUpdate('');
      
      // Refresh contract data to show updated milestone
      loadContractData();
    } catch (err: any) {
      console.error('Failed to complete milestone:', err);
      setError(err.response?.data?.error || 'Failed to complete milestone');
    }
  };

  const handleCreateDispute = async () => {
    if (!contract || !disputeData.title.trim() || !disputeData.description.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      await axiosInstance.post(`/contracts/${contract.uuid}/disputes/`, disputeData);
      setShowDisputeDialog(false);
      setDisputeData({ title: '', description: '', type: '' });
      setError('');
      // Refresh all data including draft status
      loadContractData();
    } catch (err: any) {
      console.error('Error creating dispute:', err);
      setError(err.response?.data?.error || 'Failed to create dispute');
    }
  };





  if (!mounted || isLoading) {
    return null;
  }

  if (!isAuthenticated()) {
    return null;
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </>
    );
  }

  if (!contract) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Contract not found</h2>
            <Button onClick={() => navigate.push('/contract')}>
              Back to Contracts
            </Button>
          </div>
        </div>
      </>
    );
  }

  const isClient = user?.uuid === contract.client.uuid;
  const isFreelancer = user?.uuid === contract.freelancer.uuid;

  return (
    <>
      <Navbar />
      <div className={theme === 'light' ? 'min-h-screen w-full bg-gray-100 flex flex-col pt-10' : 'min-h-screen w-full bg-black flex flex-col pt-20'}>
        <section className="py-16 px-6 w-full">
          <div className="max-w-7xl mx-auto">
            <div className="flex gap-6">
              {/* Main Content */}
              <div className="flex-1 space-y-8">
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
                        {contract.title}
                      </h1>
                      <div className="flex items-center gap-3">
                        {getStatusIcon(contract.status)}
                        <Badge className={getStatusColor(contract.status)}>
                          {formatStatus(contract.status)}
                        </Badge>
                        <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          Created {formatDate(contract.created_at)}
                        </span>
                      </div>
                      {error && (
                        <div className="mt-2 text-red-500 text-sm">{error}</div>
                      )}
                      {message && (
                        <div className="mt-2 text-green-500 text-sm">{message}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {contract.can_accept && (
                      <Button
                        onClick={() => handleContractAction('accept')}
                        className={`text-sm whitespace-nowrap ${theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Accept Contract</span>
                        <span className="sm:hidden">Accept</span>
                      </Button>
                    )}
                    
                    {contract.can_reject && (
                      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                        <DialogTrigger asChild>
                          <Button variant="destructive" className="text-sm whitespace-nowrap">
                            <XCircle className="w-4 h-4 mr-2" />
                            <span className="hidden sm:inline">Reject Contract</span>
                            <span className="sm:hidden">Reject</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                          <DialogHeader>
                            <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Reject Contract</DialogTitle>
                            <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                              Please provide a reason for rejecting this contract.
                            </DialogDescription>
                          </DialogHeader>
                          <Textarea
                            placeholder="Enter rejection reason..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className={`min-h-[100px] ${theme === 'light' ? 'bg-white text-black border-gray-300' : 'bg-neutral-800 text-white border-gray-600'}`}
                          />
                          <DialogFooter>
                            <Button variant="secondary" onClick={() => setShowRejectDialog(false)}>
                              Cancel
                            </Button>
                            <Button 
                              variant="destructive" 
                              onClick={() => handleContractAction('reject')}
                              disabled={!rejectReason.trim()}
                            >
                              Reject Contract
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                    
                    {contract.can_complete && (
                      <Button
                        onClick={() => handleContractAction('complete')}
                        className={`text-sm whitespace-nowrap ${theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'}`}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Mark Complete & Transfer Pay</span>
                        <span className="sm:hidden">Complete</span>
                      </Button>
                    )}

                    {/* Update Contract Button (Both Client and Freelancer) */}
                    {contract.can_update && !hasPendingDraft && (
                      <Button
                        variant="secondary"
                        onClick={() => {
                          // Route to different pages based on contract status
                          if (contract.status === 'active') {
                            navigate.push(`/contract/${contract.uuid}/draft/create`);
                          } else {
                            navigate.push(`/contract/${contract.uuid}/create`);
                          }
                        }}
                        className={`text-sm whitespace-nowrap ${theme === 'light' ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}`}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Update Contract</span>
                        <span className="sm:hidden">Update</span>
                      </Button>
                    )}

                    {/* Progress Update Request (Client Only) */}
                    {isClient && contract.status === 'active' && (
                      <Dialog open={showProgressDialog} onOpenChange={setShowProgressDialog}>
                        <DialogTrigger asChild>
                          <Button variant="secondary" className="text-sm whitespace-nowrap">
                            <MessageSquare className="w-4 h-4 mr-2" />
                            <span className="hidden sm:inline">Request Progress</span>
                            <span className="sm:hidden">Progress</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                          <DialogHeader>
                            <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Request Progress Update</DialogTitle>
                            <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                              Send a message to the freelancer requesting a progress update.
                            </DialogDescription>
                          </DialogHeader>
                          <Textarea
                            placeholder="Enter your message..."
                            value={progressRequest}
                            onChange={(e) => setProgressRequest(e.target.value)}
                            className={`min-h-[100px] ${theme === 'light' ? 'bg-white text-black border-gray-300' : 'bg-neutral-800 text-white border-gray-600'}`}
                          />
                          <DialogFooter>
                            <Button variant="secondary" onClick={() => setShowProgressDialog(false)}>
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleProgressRequest}
                              disabled={!progressRequest.trim()}
                              className={theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'}
                            >
                              Send Request
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}

                    {/* Milestone Update (Freelancer Only) */}
                    {isFreelancer && contract.status === 'active' && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="secondary" className="text-sm whitespace-nowrap">
                            <Target className="w-4 h-4 mr-2" />
                            <span className="hidden sm:inline">Complete Milestone</span>
                            <span className="sm:hidden">Milestone</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                          <DialogHeader>
                            <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Mark Milestone as Completed</DialogTitle>
                            <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                              Select a milestone and mark it as completed with a note.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>Select Milestone</label>
                              <Select value={selectedMilestone} onValueChange={setSelectedMilestone}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose a milestone" />
                                </SelectTrigger>
                                <SelectContent>
                                  {contract.milestones.map((milestone: any) => (
                                    <SelectItem key={milestone.uuid} value={milestone.uuid}>
                                      {milestone.title}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>Progress Update</label>
                              <Textarea
                                placeholder="Describe your progress..."
                                value={milestoneUpdate}
                                onChange={(e) => setMilestoneUpdate(e.target.value)}
                                className={`min-h-[100px] ${theme === 'light' ? 'bg-white text-black border-gray-300' : 'bg-neutral-800 text-white border-gray-600'}`}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="secondary" onClick={() => {
                              setSelectedMilestone('');
                              setMilestoneUpdate('');
                            }}>
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleMilestoneUpdate}
                              disabled={!selectedMilestone || !milestoneUpdate.trim()}
                              className={theme === 'light' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-700 hover:bg-blue-800 text-white'}
                            >
                              Submit Update
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}

                    {/* Raise Dispute */}
                    <Dialog open={showDisputeDialog} onOpenChange={setShowDisputeDialog}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="secondary"
                          className={`text-sm whitespace-nowrap ${theme === 'light' ? 'border-red-200 text-red-700 hover:bg-red-50' : 'border-red-600 text-red-400 hover:bg-red-900/20'}`}
                        >
                          <Shield className="w-4 h-4 mr-2" />
                          <span className="hidden sm:inline">Raise Dispute</span>
                          <span className="sm:hidden">Dispute</span>
                        </Button>
                      </DialogTrigger>
                      <DialogContent className={theme === 'light' ? 'bg-white' : 'bg-neutral-900'}>
                        <DialogHeader>
                          <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>
                            Raise a Dispute
                          </DialogTitle>
                          <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                            Create a dispute for this contract.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                              Dispute Title
                            </label>
                            <Input
                              value={disputeData.title}
                              onChange={(e) => setDisputeData(prev => ({ ...prev, title: e.target.value }))}
                              placeholder="Enter dispute title"
                              className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                            />
                          </div>
                          <div>
                            <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                              Dispute Type
                            </label>
                            <Select value={disputeData.type} onValueChange={(value) => setDisputeData(prev => ({ ...prev, type: value }))}>
                              <SelectTrigger className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}>
                                <SelectValue placeholder="Select dispute type" />
                              </SelectTrigger>
                              <SelectContent className={theme === 'light' ? 'bg-white border-gray-200' : 'bg-neutral-900 border-gray-700'}>
                                <SelectItem value="payment">Payment Issue</SelectItem>
                                <SelectItem value="quality">Quality Issue</SelectItem>
                                <SelectItem value="timeline">Timeline Issue</SelectItem>
                                <SelectItem value="communication">Communication Issue</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                              Description
                            </label>
                            <Textarea
                              value={disputeData.description}
                              onChange={(e) => setDisputeData(prev => ({ ...prev, description: e.target.value }))}
                              placeholder="Describe the dispute..."
                              className={`min-h-[100px] ${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}`}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            variant="secondary" 
                            onClick={() => setShowDisputeDialog(false)}
                            className={theme === 'light' ? 'border-gray-300 text-black hover:bg-gray-100' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleCreateDispute}
                            disabled={!disputeData.title.trim() || !disputeData.description.trim() || !disputeData.type}
                            className={theme === 'light' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-700 hover:bg-red-800 text-white'}
                          >
                            Create Dispute
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    {/* Chat Button - Show chat with the other party */}
                    {contract && (
                      <ChatButton
                        userId={isClient ? contract.freelancer.id : contract.client.id}
                        variant="secondary"
                        size="default"
                        className={`text-sm whitespace-nowrap ${theme === 'light' ? 'border-gray-300 text-black hover:bg-gray-100' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}`}
                      />
                    )}

                    {/* Create Draft Button */}
                    {/* {contract.status === 'active' && (
                      <Button
                        onClick={() => navigate.push(`/contract/${contractId}/draft/create`)}
                        variant="secondary"
                        className="bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Create Draft
                      </Button>
                    )} */}

                    {/* View Draft Button */}
                    {hasPendingDraft && (
                      <Button
                        onClick={() => navigate.push(`/contract/${contractId}/draft/view`)}
                        variant="secondary"
                        className={`text-sm whitespace-nowrap ${theme === 'light' ? 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100' : 'bg-purple-900/20 border-purple-600 text-purple-400 hover:bg-purple-900/30'}`}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">View Draft</span>
                        <span className="sm:hidden">Draft</span>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Total Amount
                      </CardTitle>
                      <DollarSign className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        {formatCurrency(contract.total_amount, contract.currency)}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Progress
                      </CardTitle>
                      <TrendingUp className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        {contract.progress_percentage}%
                      </div>
                      <Progress value={contract.progress_percentage} className="mt-2" />
                    </CardContent>
                  </Card>

                  <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Days Remaining
                      </CardTitle>
                      <CalendarDays className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        {contract.days_remaining}
                      </div>
                      {contract.is_overdue && (
                        <div className="flex items-center gap-1 text-red-500 text-sm mt-1">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Overdue</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        Milestones
                      </CardTitle>
                      <Target className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        {contract.milestones.length}
                      </div>
                      <div className={`text-sm mt-1 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                        {contract.milestones.filter((m: any) => m.status === 'approved').length} approved
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Main Content Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className={theme === 'light' ? 'bg-white border border-gray-300' : 'bg-neutral-900 border border-gray-800'}>
                    <TabsTrigger 
                      value="overview" 
                      className={theme === 'light' 
                        ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                        : 'text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      }
                    >
                      Overview
                    </TabsTrigger>
                    <TabsTrigger 
                      value="milestones" 
                      className={theme === 'light' 
                        ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                        : 'text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      }
                    >
                      Milestones
                    </TabsTrigger>
                    <TabsTrigger 
                      value="details" 
                      className={theme === 'light' 
                        ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                        : 'text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      }
                    >
                      Details
                    </TabsTrigger>
                    <TabsTrigger 
                      value="timeline" 
                      className={theme === 'light' 
                        ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                        : 'text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      }
                    >
                      Timeline
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Contract Overview */}
                      <div className="lg:col-span-2 space-y-6">
                        <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                          <CardHeader>
                            <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Contract Overview
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.description}
                            </p>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Services Offered</h4>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {contract.services_offered}
                                </p>
                              </div>
                              <div>
                                <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Deliverables</h4>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {contract.deliverables}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                          <CardHeader>
                            <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Recent Milestones
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {contract.milestones.slice(0, 3).map((milestone: any) => (
                                <div key={milestone.uuid} className="flex items-center justify-between p-3 rounded-lg border">
                                  <div className="flex items-center gap-3">
                                    {milestone.is_completed ? (
                                      <CheckSquare className="w-5 h-5 text-green-500" />
                                    ) : (
                                      <Square className="w-5 h-5 text-gray-400" />
                                    )}
                                    <div>
                                      <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                        {milestone.title}
                                      </h4>
                                      <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                        Due: {formatDate(milestone.due_date)}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                      {formatCurrency(milestone.amount)}
                                    </div>
                                    <Badge className={getStatusColor(milestone.is_completed ? 'completed' : 'pending')}>
                                      {milestone.is_completed ? 'Completed' : 'Pending'}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Sidebar */}
                      <div className="space-y-6">
                        <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                          <CardHeader>
                            <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Deadline Countdown
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <CountdownTimer date={contract.delivery_date} />
                          </CardContent>
                        </Card>

                        <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                          <CardHeader>
                            <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Parties
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Client</h4>
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-500" />
                                <span className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {contract.client.user_name}
                                </span>
                              </div>
                            </div>
                            <Separator />
                            <div>
                              <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Freelancer</h4>
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-gray-500" />
                                <span className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {contract.freelancer.user_name}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                          <CardHeader>
                            <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              Timeline
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Start Date</span>
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                {formatDate(contract.start_date)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Delivery Date</span>
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                {formatDate(contract.delivery_date)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Expiry Date</span>
                              <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                {formatDate(contract.expiry_date)}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="milestones" className="mt-6">
                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Milestones
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4">
                          {contract.milestones.map((milestone: any) => (
                            <MilestoneCard
                              key={milestone.uuid}
                              milestone={milestone}
                              contractUuid={contract.uuid}
                              contract={contract}
                              onMilestoneAction={loadContractData}
                            />
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="details" className="mt-6">
                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Contract Details
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Acceptance Criteria</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.acceptance_criteria}
                            </p>
                          </div>
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Communication Preferences</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.communication_preferences}
                            </p>
                          </div>
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Intellectual Property Rights</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.intellectual_property_rights}
                            </p>
                          </div>
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Confidentiality Terms</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.confidentiality_terms}
                            </p>
                          </div>
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Dispute Resolution</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.dispute_resolution}
                            </p>
                          </div>
                          <div>
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Termination Clauses</h4>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              {contract.termination_clauses}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="timeline" className="mt-6">
                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Contract Timeline
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-4">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <div>
                              <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>Contract Created</h4>
                              <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                {formatDate(contract.created_at)}
                              </p>
                            </div>
                          </div>
                          
                          {contract.client_approved_at && (
                            <div className="flex items-center gap-4">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <div>
                                <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>Client Approved</h4>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {formatDate(contract.client_approved_at)}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {contract.freelancer_approved_at && (
                            <div className="flex items-center gap-4">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <div>
                                <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>Freelancer Approved</h4>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {formatDate(contract.freelancer_approved_at)}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {contract.completed_at && (
                            <div className="flex items-center gap-4">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <div>
                                <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>Contract Completed</h4>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {formatDate(contract.completed_at)}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>

              {/* History Sidebar */}
              <div className="w-80">
                <Card className={`${theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'} sticky top-6`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                        Contract History
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowHistory(!showHistory)}
                      >
                        {showHistory ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </Button>
                    </div>
                  </CardHeader>
                  
                  {showHistory && (
                    <CardContent>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {history.length === 0 ? (
                          <div className={`text-center py-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                            <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No history yet</p>
                          </div>
                        ) : (
                          history.map((entry, index) => (
                            <div key={index} className="border-l-2 border-blue-500 pl-4 pb-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                                    {formatHistoryEntry(entry, contract)}
                                  </p>
                                  <p className={`text-xs ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                    {formatDate(entry.created_at)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
} 