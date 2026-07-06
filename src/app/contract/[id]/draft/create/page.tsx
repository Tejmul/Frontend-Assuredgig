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

export default function CreateDraftPage() {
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

  // Load contract and pre-fill form
  useEffect(() => {
    const fetchContract = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/contracts/${contractId}/`);
        const contractData = response.data.contract;
        setContract(contractData);
        
        // Pre-fill form with current contract data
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
            title: m.title,
            description: m.description,
            due_date: m.due_date ? m.due_date.split('T')[0] : '',
            amount: m.amount?.toString() || ''
          })) || []
        });
      } catch (err: any) {
        console.error('Failed to fetch contract:', err);
        setError(err.response?.data?.error || 'Failed to load contract');
        navigate.push('/contract');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated() && contractId) {
      fetchContract();
    }
  }, [isAuthenticated, contractId, navigate]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [...prev.milestones, {
        title: '',
        description: '',
        due_date: '',
        amount: ''
      }]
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
      setError('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.total_amount || parseFloat(formData.total_amount) <= 0) {
      setError('Total amount must be greater than 0');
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
    if (new Date(formData.delivery_date) <= new Date(formData.start_date)) {
      setError('Delivery date must be after start date');
      return false;
    }
    
    // Validate milestones
    for (let i = 0; i < formData.milestones.length; i++) {
      const milestone = formData.milestones[i];
      if (!milestone.title.trim()) {
        setError(`Milestone ${i + 1} title is required`);
        return false;
      }
      if (!milestone.due_date) {
        setError(`Milestone ${i + 1} due date is required`);
        return false;
      }
      if (!milestone.amount || parseFloat(milestone.amount) <= 0) {
        setError(`Milestone ${i + 1} amount must be greater than 0`);
        return false;
      }
    }
    
    return true;
  };

  const handleSaveDraft = async () => {
    if (!validateForm()) return;
    
    try {
      setSaving(true);
      setError('');
      
      const draftData = {
        ...formData,
        total_amount: parseFloat(formData.total_amount),
        milestones: formData.milestones.map(m => ({
          ...m,
          amount: parseFloat(m.amount)
        }))
      };
      
      await axiosInstance.post(`/contracts/${contractId}/create-draft/`, draftData);
      
      setMessage('Draft created successfully!');
      setTimeout(() => {
        navigate.push(`/contract/${contractId}`);
      }, 2000);
      
    } catch (err: any) {
      console.error('Failed to create draft:', err);
      setError(err.response?.data?.error || 'Failed to create draft');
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
                  onClick={() => navigate.push(`/contract/${contractId}`)}
                  className={theme === 'light' ? 'border-black text-black hover:bg-black hover:text-white' : 'border-gray-600 text-gray-300 hover:bg-gray-800'}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Contract
                </Button>
                <div>
                  <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-black' : 'text-white'} mb-2`}>
                    Create Contract Draft
                  </h1>
                  <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Edit contract details and submit for approval
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="bg-cyan-600 hover:bg-cyan-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Creating...' : 'Create Draft'}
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
                        style={{colorScheme: theme}}
                        onChange={(e) => handleInputChange('start_date', e.target.value)}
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
                        step="0.01"
                        min="0"
                        className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                      />
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Currency
                      </label>
                      <select
                        value={formData.currency}
                        onChange={(e) => handleInputChange('currency', e.target.value)}
                        className={`w-full px-3 py-2 border rounded-md ${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}`}
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="CAD">CAD</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Deliverables */}
              <Card className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-900 border-gray-800'}>
                <CardHeader>
                  <CardTitle className={`${theme === 'light' ? 'text-black' : 'text-white'}`}>
                    Deliverables
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={formData.deliverables}
                    onChange={(e) => handleInputChange('deliverables', e.target.value)}
                    placeholder="Describe the deliverables and expected outcomes"
                    rows={4}
                    className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                  />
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
                      onClick={addMilestone}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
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
                        <Button
                          onClick={() => removeMilestone(index)}
                          size="sm"
                          variant="destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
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
                      </div>
                      
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                          Description
                        </label>
                        <Textarea
                          value={milestone.description}
                          onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                          placeholder="Describe this milestone"
                          rows={2}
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
                          step="0.01"
                          min="0"
                          className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                        />
                      </div>
                    </div>
                  ))}
                  
                  {formData.milestones.length === 0 && (
                    <div className={`text-center py-8 ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
                      <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No milestones added yet. Click &quot;Add Milestone&quot; to get started.</p>
                    </div>
                  )}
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
                      Acceptance Criteria
                    </label>
                    <Textarea
                      value={formData.acceptance_criteria}
                      onChange={(e) => handleInputChange('acceptance_criteria', e.target.value)}
                      placeholder="Define acceptance criteria for deliverables"
                      rows={3}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                      Communication Preferences
                    </label>
                    <Textarea
                      value={formData.communication_preferences}
                      onChange={(e) => handleInputChange('communication_preferences', e.target.value)}
                      placeholder="Define communication channels and frequency"
                      rows={3}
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
                      placeholder="Define IP rights and ownership"
                      rows={3}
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
                      placeholder="Define confidentiality and NDA terms"
                      rows={3}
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
                      placeholder="Define dispute resolution process"
                      rows={3}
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
                      placeholder="Define termination conditions and process"
                      rows={3}
                      className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <Button
                variant="secondary"
                onClick={() => navigate.push(`/contract/${contractId}`)}
                className={theme === 'light' ? 'border-gray-300' : 'border-gray-600'}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveDraft}
                disabled={saving}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Creating Draft...' : 'Create Draft'}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
} 