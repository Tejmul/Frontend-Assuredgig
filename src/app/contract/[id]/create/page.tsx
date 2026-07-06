"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Save, Send, Plus, Trash2, Calendar, DollarSign, FileText,
  Target, Users, AlertCircle, CheckCircle
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useParams, useRouter } from 'next/navigation';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import axiosInstance from '@/lib/axios';

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export default function UpdateContractPage() {
  const params = useParams();
  const navigate = useRouter();
  const { theme, mounted } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuthContext();
  
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const contractId = params.id as string;

  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    services_offered: '',
    start_date: '',
    delivery_date: '',
    expiry_date: '',
    total_amount: '',
    currency: 'USD',
    deliverables: '',
    acceptance_criteria: '',
    communication_preferences: '',
    intellectual_property_rights: '',
    confidentiality_terms: '',
    dispute_resolution: '',
    termination_clauses: '',
    milestones: [] as any[]
  });

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      navigate.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, navigate]);

  // Load application and pre-fill form
  useEffect(() => {
    const fetchContract = async () => {
      if (!contractId) {
        setError('Contract ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axiosInstance.get(`/contracts/${contractId}/`);
        const contractData = response.data.contract;
        setContract(contractData);
        
        // Pre-fill form with contract data
        setFormData({
          title: contractData.title || '',
          description: contractData.description || '',
          services_offered: contractData.services_offered || '',
          start_date: contractData.start_date ? contractData.start_date.split('T')[0] : '',
          delivery_date: contractData.delivery_date ? contractData.delivery_date.split('T')[0] : '',
          expiry_date: contractData.expiry_date ? contractData.expiry_date.split('T')[0] : '',
          total_amount: contractData.total_amount?.toString() || '',
          currency: contractData.currency || 'USD',
          deliverables: contractData.deliverables || '',
          acceptance_criteria: contractData.acceptance_criteria || '',
          communication_preferences: contractData.communication_preferences || '',
          intellectual_property_rights: contractData.intellectual_property_rights || '',
          confidentiality_terms: contractData.confidentiality_terms || '',
          dispute_resolution: contractData.dispute_resolution || '',
          termination_clauses: contractData.termination_clauses || '',
          milestones: contractData.milestones?.map((m: any) => ({
            title: m.title || '',
            amount: m.amount?.toString() || '',
            due_date: m.due_date ? m.due_date.split('T')[0] : '',
            description: m.description || ''
          })) || [{ title: '', amount: '', due_date: '', description: '' }]
        });
        
      } catch (err: any) {
        console.error('Failed to fetch contract:', err);
        setError(err.response?.data?.error || 'Failed to fetch contract');
      } finally {
        setLoading(false);
      }
    };

    fetchContract();
  }, [contractId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [...prev.milestones, { title: '', amount: '', due_date: '', description: '' }]
    }));
  };

  const updateMilestone = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.map((milestone, i) => 
        i === index ? { ...milestone, [field]: value } : milestone
      )
    }));
  };

  const removeMilestone = (index: number) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Contract title is required');
      return false;
    }
    
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    
    if (!formData.start_date) {
      setError('Start date is required');
      return false;
    }
    
    if (!formData.delivery_date) {
      setError('Delivery date is required');
      return false;
    }
    
    // Validate delivery date is not in the past
    const deliveryDate = new Date(formData.delivery_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (deliveryDate < today) {
      setError('Delivery date cannot be in the past');
      return false;
    }
    
    if (!formData.total_amount || parseFloat(formData.total_amount) <= 0) {
      setError('Total amount must be greater than 0');
      return false;
    }
    
    if (!formData.deliverables.trim()) {
      setError('Deliverables are required');
      return false;
    }
    
    if (!formData.acceptance_criteria.trim()) {
      setError('Acceptance criteria are required');
      return false;
    }
    
    // Validate milestones
    const validMilestones = formData.milestones.filter(m => m.title && m.amount && m.due_date);
    if (validMilestones.length === 0) {
      setError('At least one milestone is required');
      return false;
    }
    
    for (let i = 0; i < validMilestones.length; i++) {
      const milestone = validMilestones[i];
      if (!milestone.title.trim()) {
        setError(`Milestone ${i + 1} title is required`);
        return false;
      }
      if (!milestone.amount || parseFloat(milestone.amount) <= 0) {
        setError(`Milestone ${i + 1} amount must be greater than 0`);
        return false;
      }
      if (!milestone.due_date) {
        setError(`Milestone ${i + 1} due date is required`);
        return false;
      }
    }
    
    return true;
  };

  const handleUpdateContract = async () => {
    if (!validateForm() || !contract) return;
    
    try {
      setSaving(true);
      setError('');
      
      const contractData = {
        title: formData.title,
        description: formData.description,
        services_offered: formData.services_offered,
        start_date: formData.start_date,
        delivery_date: formData.delivery_date,
        expiry_date: formData.expiry_date || null,
        total_amount: parseFloat(formData.total_amount),
        currency: formData.currency,
        deliverables: formData.deliverables,
        acceptance_criteria: formData.acceptance_criteria,
        communication_preferences: formData.communication_preferences,
        intellectual_property_rights: formData.intellectual_property_rights,
        confidentiality_terms: formData.confidentiality_terms,
        dispute_resolution: formData.dispute_resolution,
        termination_clauses: formData.termination_clauses,
        milestones: formData.milestones
          .filter(m => m.title && m.amount && m.due_date)
          .map(m => ({
            title: m.title,
            amount: parseFloat(m.amount),
            due_date: m.due_date,
            description: m.description || ''
          }))
      };
      
      await axiosInstance.put(`/contracts/${contractId}/`, contractData);
      
      setMessage('Contract updated successfully!');
      setTimeout(() => {
        navigate.push('/contract');
      }, 2000);
      
    } catch (err: any) {
      console.error('Failed to update contract:', err);
      setError(err.response?.data?.error || 'Failed to update contract');
    } finally {
      setSaving(false);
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

  return (
    <>
      <Navbar />
      <div className={theme === 'light' ? 'min-h-screen w-full bg-gray-100 flex flex-col pt-10' : 'min-h-screen w-full bg-black flex flex-col pt-20'}>
        <section className="py-16 px-6 w-full">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  variant="secondary"
                  onClick={() => navigate.push('/contract')}
                  className={theme === 'light' ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Contracts
                </Button>
                <div>
                  <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                    Update Contract
                  </h1>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Update contract: {contract?.title}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={handleUpdateContract}
                  disabled={saving}
                  className="bg-cyan-600 hover:bg-cyan-700"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {saving ? 'Updating...' : 'Update Contract'}
                </Button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {message}
              </div>
            )}

            {/* Contract Info */}
            <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
              <CardHeader>
                <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                  Contract Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Contract Title
                    </label>
                    <p className={`${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {contract.title}
                    </p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Total Amount
                    </label>
                    <p className={`${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                      {formatCurrency(parseFloat(contract.total_amount))}
                    </p>
                  </div>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    Description
                  </label>
                  <p className={`${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
                    {contract.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Form */}
            <div className="space-y-6">
              {/* Basic Information */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Contract Title *
                    </label>
                    <Input
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter contract title"
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Description *
                    </label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Describe the project and requirements"
                      rows={4}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Services Offered
                    </label>
                    <Textarea
                      value={formData.services_offered}
                      onChange={(e) => handleInputChange('services_offered', e.target.value)}
                      placeholder="List the services to be provided"
                      rows={3}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Timeline and Budget */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    Timeline & Budget
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Start Date *
                      </label>
                      <Input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => handleInputChange('start_date', e.target.value)}
                        style={{ colorScheme: theme }}
                        className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Delivery Date *
                      </label>
                      <Input
                        type="date"
                        value={formData.delivery_date}
                        style={{colorScheme: theme}}
                        onChange={(e) => handleInputChange('delivery_date', e.target.value)}
                        className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Expiry Date
                      </label>
                      <Input
                        type="date"
                        value={formData.expiry_date}
                        style={{colorScheme: theme}}
                        onChange={(e) => handleInputChange('expiry_date', e.target.value)}
                        className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Total Amount *
                      </label>
                      <Input
                        type="number"
                        value={formData.total_amount}
                        onChange={(e) => handleInputChange('total_amount', e.target.value)}
                        placeholder="0.00"
                        className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Currency
                      </label>
                      <Input
                        value={formData.currency}
                        onChange={(e) => handleInputChange('currency', e.target.value)}
                        placeholder="USD"
                        className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Deliverables and Acceptance Criteria */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    Deliverables & Acceptance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Deliverables *
                    </label>
                    <Textarea
                      value={formData.deliverables}
                      onChange={(e) => handleInputChange('deliverables', e.target.value)}
                      placeholder="What will be delivered"
                      rows={3}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Acceptance Criteria *
                    </label>
                    <Textarea
                      value={formData.acceptance_criteria}
                      onChange={(e) => handleInputChange('acceptance_criteria', e.target.value)}
                      placeholder="Criteria for accepting the work"
                      rows={3}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Terms and Conditions */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    Terms & Conditions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Communication Preferences
                    </label>
                    <Textarea
                      value={formData.communication_preferences}
                      onChange={(e) => handleInputChange('communication_preferences', e.target.value)}
                      placeholder="Preferred communication methods and frequency"
                      rows={2}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Intellectual Property Rights
                    </label>
                    <Textarea
                      value={formData.intellectual_property_rights}
                      onChange={(e) => handleInputChange('intellectual_property_rights', e.target.value)}
                      placeholder="IP rights and ownership terms"
                      rows={2}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Confidentiality Terms
                    </label>
                    <Textarea
                      value={formData.confidentiality_terms}
                      onChange={(e) => handleInputChange('confidentiality_terms', e.target.value)}
                      placeholder="Confidentiality and NDA terms"
                      rows={2}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Dispute Resolution
                    </label>
                    <Textarea
                      value={formData.dispute_resolution}
                      onChange={(e) => handleInputChange('dispute_resolution', e.target.value)}
                      placeholder="How disputes will be resolved"
                      rows={2}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Termination Clauses
                    </label>
                    <Textarea
                      value={formData.termination_clauses}
                      onChange={(e) => handleInputChange('termination_clauses', e.target.value)}
                      placeholder="Conditions for contract termination"
                      rows={2}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Milestones */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                      Milestones
                    </CardTitle>
                    <Button
                      type="button"
                      onClick={addMilestone}
                      variant="secondary"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Milestone
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {formData.milestones.map((milestone, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${theme === 'light' ? 'text-black' : 'text-white'}`}>
                          Milestone {index + 1}
                        </h4>
                        {formData.milestones.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeMilestone(index)}
                            variant="destructive"
                            size="sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Title *
                          </label>
                          <Input
                            value={milestone.title}
                            onChange={(e) => updateMilestone(index, 'title', e.target.value)}
                            placeholder="Milestone title"
                            className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                          />
                        </div>
                        
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                            Amount *
                          </label>
                          <Input
                            type="number"
                            value={milestone.amount}
                            onChange={(e) => updateMilestone(index, 'amount', e.target.value)}
                            placeholder="0.00"
                            className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Due Date *
                        </label>
                        <Input
                          type="date"
                          value={milestone.due_date}
                        style={{colorScheme: theme}}
                          onChange={(e) => updateMilestone(index, 'due_date', e.target.value)}
                          className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
                        />
                      </div>
                      
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Description
                        </label>
                        <Textarea
                          value={milestone.description}
                          onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                          placeholder="Milestone description"
                          rows={2}
                          className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>
    </>
  );
} 