"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, CheckCircle, XCircle, FileText, Calendar, DollarSign, Target,
  Users, AlertCircle, Clock, Edit, MessageSquare
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';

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

export default function DraftViewPage() {
  const params = useParams();
  const navigate = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuthContext();
  
  const [contract, setContract] = useState<any>(null);
  const [draft, setDraft] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [approvalNote, setApprovalNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  
  const contractId = params.id as string;

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      navigate.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, navigate]);

  // Load contract and draft
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch contract
        const contractResponse = await axiosInstance.get(`/contracts/${contractId}/`);
        setContract(contractResponse.data.contract);
        
        // Fetch draft
        const draftResponse = await axiosInstance.get(`/contracts/${contractId}/draft/`);
        setDraft(draftResponse.data.draft);
        
      } catch (err: any) {
        console.error('Failed to fetch data:', err);
        if (err.response?.status === 404) {
          setError('No draft found for this contract');
        } else {
          setError(err.response?.data?.error || 'Failed to load draft');
        }
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated() && contractId) {
      fetchData();
    }
  }, [isAuthenticated, contractId]);

  const handleDraftAction = async (action: 'approve' | 'reject') => {
    if (!draft) return;

    try {
      setError('');
      
      if (action === 'approve') {
        if (!approvalNote.trim()) {
          setError("Please provide an approval note");
          return;
        }
        await axiosInstance.post(`/contracts/${contractId}/approve-draft/`, { 
          approval_note: approvalNote 
        });
        setMessage('Draft approved successfully!');
        setShowApprovalDialog(false);
        setApprovalNote('');
      } else {
        if (!rejectionReason.trim()) {
          setError("Please provide a rejection reason");
          return;
        }
        await axiosInstance.post(`/contracts/${contractId}/reject-draft/`, { 
          rejection_reason: rejectionReason 
        });
        setMessage('Draft rejected successfully!');
        setShowRejectionDialog(false);
        setRejectionReason('');
      }
      
      // Redirect to main contract page after approval/rejection
      setTimeout(() => {
        navigate.push(`/contract/${contractId}`);
      }, 1500); // Give user time to see the success message
      
    } catch (err: any) {
      console.error(`Error ${action}ing draft:`, err);
      setError(err.response?.data?.error || `Failed to ${action} draft`);
    }
  };

  const handleCancelDraft = async () => {
    try {
      setError('');
      await axiosInstance.post(`/contracts/${contractId}/cancel-draft/`);
      setMessage('Draft cancelled successfully!');
      setShowCancelDialog(false);
      
      // Redirect to main contract page after cancellation
      setTimeout(() => {
        navigate.push(`/contract/${contractId}`);
      }, 1500); // Give user time to see the success message
      
    } catch (err: any) {
      console.error('Error cancelling draft:', err);
      setError(err.response?.data?.error || 'Failed to cancel draft');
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
        </div>
      </>
    );
  }

  if (!contract || !draft) {
    return (
      <>
        <Navbar />
        <div className={`flex justify-center items-center min-h-screen ${theme === 'light' ? 'bg-white' : 'bg-neutral-900'}`}>
          <div className="text-center">
            <h2 className={`text-2xl font-bold mb-2 ${theme === 'light' ? 'text-black' : 'text-white'}`}>
              {error || 'Draft not found'}
            </h2>
            <Button 
              onClick={() => navigate.push(`/contract/${contractId}`)}
              className={theme === 'light' ? 'bg-cyan-600 hover:bg-cyan-700 text-white' : 'bg-cyan-500 hover:bg-cyan-600 text-white'}
            >
              Back to Contract
            </Button>
          </div>
        </div>
      </>
    );
  }

  const isClient = user?.uuid === contract.client.uuid;
  const isFreelancer = user?.uuid === contract.freelancer.uuid;
      const canApprove = (isClient && draft.updated_by === contract.freelancer.id) || 
                  (isFreelancer && draft.updated_by === contract.client.id);
  const canReject = canApprove;
  const canCancel = (isClient && draft.updated_by === contract.client.id) || 
                   (isFreelancer && draft.updated_by === contract.freelancer.id);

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
                  onClick={() => navigate.push(`/contract/${contractId}`)}
                  className={theme === 'light' ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Contract
                </Button>
                <div>
                  <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                    Contract Draft
                  </h1>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                      Draft
                    </Badge>
                    <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                                              Created by {draft.updated_by === contract.client.id ? contract.client.user_name : contract.freelancer.user_name}
                    </span>
                    <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      {formatDate(draft.created_at)}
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

              <div className="flex gap-3">
                {canApprove && (
                  <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
                    <DialogTrigger asChild>
                      <Button className={theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve Draft
                      </Button>
                    </DialogTrigger>
                    <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                      <DialogHeader>
                        <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Approve Draft</DialogTitle>
                        <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                          Please provide a note for approving this draft.
                        </DialogDescription>
                      </DialogHeader>
                      <Textarea
                        placeholder="Enter approval note..."
                        value={approvalNote}
                        onChange={(e) => setApprovalNote(e.target.value)}
                        className={`min-h-[100px] ${theme === 'light' ? 'bg-white text-black border-gray-300' : 'bg-neutral-800 text-white border-gray-600'}`}
                      />
                      <DialogFooter>
                        <Button variant="secondary" onClick={() => setShowApprovalDialog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => handleDraftAction('approve')}
                          disabled={!approvalNote.trim()}
                          className={theme === 'light' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}
                        >
                          Approve Draft
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
                
                {canReject && (
                  <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
                    <DialogTrigger asChild>
                      <Button variant="destructive">
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject Draft
                      </Button>
                    </DialogTrigger>
                    <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                      <DialogHeader>
                        <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Reject Draft</DialogTitle>
                        <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                          Please provide a reason for rejecting this draft.
                        </DialogDescription>
                      </DialogHeader>
                      <Textarea
                        placeholder="Enter rejection reason..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        className={`min-h-[100px] ${theme === 'light' ? 'bg-white text-black border-gray-300' : 'bg-neutral-800 text-white border-gray-600'}`}
                      />
                      <DialogFooter>
                        <Button variant="secondary" onClick={() => setShowRejectionDialog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          variant="destructive" 
                          onClick={() => handleDraftAction('reject')}
                          disabled={!rejectionReason.trim()}
                        >
                          Reject Draft
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
                
                {canCancel && (
                  <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                    <DialogTrigger asChild>
                      <Button variant="secondary" className={theme === 'light' ? 'border-orange-500 text-orange-600 hover:bg-orange-50' : 'border-orange-400 text-orange-400 hover:bg-orange-950'}>
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel Draft
                      </Button>
                    </DialogTrigger>
                    <DialogContent className={theme === 'light' ? 'bg-white text-black' : 'bg-neutral-900 text-white border-gray-700'}>
                      <DialogHeader>
                        <DialogTitle className={theme === 'light' ? 'text-black' : 'text-white'}>Cancel Draft</DialogTitle>
                        <DialogDescription className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
                          Are you sure you want to cancel this draft? This action cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="secondary" onClick={() => setShowCancelDialog(false)}>
                          Keep Draft
                        </Button>
                        <Button 
                          variant="secondary"
                          onClick={handleCancelDraft}
                          className={theme === 'light' ? 'border-orange-500 text-orange-600 hover:bg-orange-50' : 'border-orange-400 text-orange-400 hover:bg-orange-950'}
                        >
                          Cancel Draft
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>

            {/* Draft Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Original Amount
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
                    New Amount
                  </CardTitle>
                  <DollarSign className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {formatCurrency(draft.total_amount, draft.currency)}
                  </div>
                  <div className={`text-sm ${draft.total_amount > contract.total_amount ? 'text-red-500' : 'text-green-500'}`}>
                    {draft.total_amount > contract.total_amount ? '+' : ''}{formatCurrency(draft.total_amount - contract.total_amount, draft.currency)}
                  </div>
                </CardContent>
              </Card>

              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Original Milestones
                  </CardTitle>
                  <Target className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {contract.milestones.length}
                  </div>
                </CardContent>
              </Card>

              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Draft Milestones
                  </CardTitle>
                  <Target className={`h-4 w-4 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`} />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    {draft.draft_milestones ? draft.draft_milestones.length : 'Same'}
                  </div>
                  <div className={`text-sm ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {draft.draft_milestones ? 
                      `${draft.draft_milestones.length > contract.milestones.length ? '+' : ''}${draft.draft_milestones.length - contract.milestones.length} changes` :
                      'No milestone changes'
                    }
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className={theme === 'light' ? 'bg-white border border-gray-300' : 'bg-neutral-900 border border-gray-800'}>
                <TabsTrigger 
                  value="overview" 
                  className={theme === 'light' 
                    ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                    : 'text-gray-300 data-[state=active]:bg-cyan-600 data-[state=active]:text-white'
                  }
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="changes" 
                  className={theme === 'light' 
                    ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                    : 'text-gray-300 data-[state=active]:bg-cyan-600 data-[state=active]:text-white'
                  }
                >
                  Changes
                </TabsTrigger>
                <TabsTrigger 
                  value="milestones" 
                  className={theme === 'light' 
                    ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                    : 'text-gray-300 data-[state=active]:bg-cyan-600 data-[state=active]:text-white'
                  }
                >
                  Milestones
                </TabsTrigger>
                <TabsTrigger 
                  value="terms" 
                  className={theme === 'light' 
                    ? 'text-gray-700 data-[state=active]:bg-black data-[state=active]:text-white' 
                    : 'text-gray-300 data-[state=active]:bg-cyan-600 data-[state=active]:text-white'
                  }
                >
                  Terms
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Draft Overview */}
                  <div className="lg:col-span-2 space-y-6">
                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Draft Overview
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Title</h4>
                          <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            {draft.title}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Description</h4>
                          <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            {draft.description}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Services Offered</h4>
                          <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            {draft.services_offered}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>Deliverables</h4>
                          <p className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                            {draft.deliverables}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-6">
                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Timeline Changes
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Start Date</span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {formatDate(draft.start_date)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Delivery Date</span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {formatDate(draft.delivery_date)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Expiry Date</span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {formatDate(draft.expiry_date)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                      <CardHeader>
                        <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Draft Status
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Status</span>
                          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                            Pending Approval
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Created</span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {formatDate(draft.created_at)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>By</span>
                          <span className={`text-sm font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                            {draft.updated_by === contract.client.id ? contract.client.user_name : contract.freelancer.user_name}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="changes" className="mt-6">
                <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                  <CardHeader>
                    <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      Changes Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Title Changes */}
                    {draft.title !== contract.title && (
                      <div className="border rounded-lg p-4">
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Title</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Original</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>{contract.title}</p>
                          </div>
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>New</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>{draft.title}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Amount Changes */}
                    {draft.total_amount !== contract.total_amount && (
                      <div className="border rounded-lg p-4">
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Total Amount</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Original</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                              {formatCurrency(contract.total_amount, contract.currency)}
                            </p>
                          </div>
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>New</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                              {formatCurrency(draft.total_amount, draft.currency)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Timeline Changes */}
                    {(draft.start_date !== contract.start_date || 
                      draft.delivery_date !== contract.delivery_date || 
                      draft.expiry_date !== contract.expiry_date) && (
                      <div className="border rounded-lg p-4">
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Timeline</h4>
                        <div className="space-y-3">
                          {draft.start_date !== contract.start_date && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Start Date</label>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                                  {formatDate(contract.start_date)} → {formatDate(draft.start_date)}
                                </p>
                              </div>
                            </div>
                          )}
                          {draft.delivery_date !== contract.delivery_date && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Delivery Date</label>
                                <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                                  {formatDate(contract.delivery_date)} → {formatDate(draft.delivery_date)}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Milestone Changes */}
                    {draft.draft_milestones && draft.draft_milestones.length !== contract.milestones.length && (
                      <div className="border rounded-lg p-4">
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Milestones</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Original</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                              {contract.milestones.length} milestones
                            </p>
                          </div>
                          <div>
                            <label className={`text-sm font-medium ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>New</label>
                            <p className={`text-sm ${theme === 'light' ? 'text-gray-800' : 'text-gray-300'}`}>
                              {draft.draft_milestones.length} milestones
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="milestones" className="mt-6">
                <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                  <CardHeader>
                    <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      Draft Milestones
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {draft.draft_milestones && draft.draft_milestones.length > 0 ? draft.draft_milestones.map((milestone: any, index: number) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                              {milestone.title}
                            </h4>
                            <Badge className="bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300">
                              {formatCurrency(milestone.amount, draft.currency)}
                            </Badge>
                          </div>
                          <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} mb-3`}>
                            {milestone.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm">
                            <div className={`flex items-center gap-1 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                              <Calendar className="w-4 h-4" />
                              <span>Due: {formatDate(milestone.due_date)}</span>
                            </div>
                          </div>
                        </div>
                      )) : (
                        <div className={`text-center py-8 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                          <p>No milestone changes in this draft</p>
                          <p className="text-sm mt-1">Draft uses the same milestones as the original contract</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="terms" className="mt-6">
                <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                  <CardHeader>
                    <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      Terms & Conditions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Acceptance Criteria</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.acceptance_criteria}
                        </p>
                      </div>
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Communication Preferences</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.communication_preferences}
                        </p>
                      </div>
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Intellectual Property Rights</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.intellectual_property_rights}
                        </p>
                      </div>
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Confidentiality Terms</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.confidentiality_terms}
                        </p>
                      </div>
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Dispute Resolution</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.dispute_resolution}
                        </p>
                      </div>
                      <div>
                        <h4 className={`font-semibold ${theme === 'light' ? 'text-black' : 'text-white'} mb-3`}>Termination Clauses</h4>
                        <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                          {draft.termination_clauses}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </div>
    </>
  );
} 