'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  MapPin,
  Clock,
  DollarSign,
  Eye,
  Heart,
  MessageCircle,
  Award,
  Briefcase,
  User,
  Mail,
  Phone,
  ExternalLink,
  CheckCircle,
  Code,
  Palette,
  Database,
  Cloud,
  Smartphone,
  Globe,
  Plus,
  X,
  Save,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import { useRouter } from 'next/navigation';
import { PortfolioCertification } from '../types/portfolio';

interface PortfolioFormData {
  title: string;
  location: string;
  response_time: string;
  links: string;
  skills: Array<{
    name: string;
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
    image?: string | null;
    project_url: string;
    completion_date: string;
  }>;
  certifications: Array<{
    name: string;
    organization: string;
    issue_date: string | null;
    expiry_date: string | null;
    certificate_url: string | null;
  }>;
}

interface FieldErrors {
  title?: string;
  location?: string;
  response_time?: string;
  links?: string;
  general?: string;
}

const skillCategories = [
  { name: 'frontend', icon: <Code className="w-4 h-4" /> },
  { name: 'backend', icon: <Database className="w-4 h-4" /> },
  { name: 'design', icon: <Palette className="w-4 h-4" /> },
  { name: 'cloud', icon: <Cloud className="w-4 h-4" /> },
  { name: 'mobile', icon: <Smartphone className="w-4 h-4" /> },
  { name: 'other', icon: <Globe className="w-4 h-4" /> }
];

const projectCategories = [
  'Web Development',
  'Mobile Development',
  'Design',
  'Writing',
  'Marketing',
  'Data Science',
  'AI & Machine Learning',
  'Animation',
  'Video Editing'
];

// Predefined languages list
const commonLanguages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian', 
  'Chinese (Mandarin)', 'Chinese (Cantonese)', 'Japanese', 'Korean', 'Arabic', 
  'Hindi', 'Bengali', 'Urdu', 'Turkish', 'Dutch', 'Swedish', 'Norwegian', 
  'Danish', 'Finnish', 'Polish', 'Czech', 'Hungarian', 'Romanian', 'Bulgarian',
  'Greek', 'Hebrew', 'Thai', 'Vietnamese', 'Indonesian', 'Malay', 'Filipino'
];

// Proficiency levels
const proficiencyLevels = [
  'native',
  'conversational',
  'basic'
];

export default function CreatePortfolioPage() {
  const { theme, mounted } = useTheme();
  const { user, fetchUserProfile } = useAuthContext();
  const router = useRouter();
  const [formData, setFormData] = useState<PortfolioFormData>({
    title: '',
    location: '',
    response_time: '',
    links: '',

    skills: [],
    languages: [],
    projects: [],
    certifications: []
  });
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const hasPopulatedForm = useRef(false);

  // Form section states
  const [newSkill, setNewSkill] = useState({ name: '', category: 'frontend' });
  const [newLanguage, setNewLanguage] = useState({ name: '', proficiency: 'conversational' });
  const [customLanguage, setCustomLanguage] = useState('');
  const [newProject, setNewProject] = useState({
    title: '',
    category: '',
    description: '',
    image: undefined as string | null | undefined,
    project_url: '',
    completion_date: ''
  });
  const [newCertification, setNewCertification] = useState({
    name: '',
    organization: '',
    issue_date: '',
    expiry_date: '',
    certificate_url: ''
  });

  // Helper function to categorize skills
  const categorizeSkill = useCallback((skillName: string): string => {
    const skill = skillName.toLowerCase();
    
    if (skill.includes('react') || skill.includes('vue') || skill.includes('angular') || 
        skill.includes('javascript') || skill.includes('typescript') || skill.includes('html') || 
        skill.includes('css') || skill.includes('node') || skill.includes('php') || 
        skill.includes('python') || skill.includes('django') || skill.includes('flask') ||
        skill.includes('java') || skill.includes('spring') || skill.includes('c#') ||
        skill.includes('asp.net') || skill.includes('ruby') || skill.includes('rails')) {
      return 'frontend';
    }
    
    if (skill.includes('figma') || skill.includes('photoshop') || skill.includes('illustrator') ||
        skill.includes('sketch') || skill.includes('ui') || skill.includes('ux') ||
        skill.includes('design') || skill.includes('wireframe') || skill.includes('prototype')) {
      return 'design';
    }
    
    if (skill.includes('mysql') || skill.includes('postgresql') || skill.includes('mongodb') ||
        skill.includes('redis') || skill.includes('database') || skill.includes('sql') ||
        skill.includes('nosql')) {
      return 'backend';
    }
    
    if (skill.includes('aws') || skill.includes('azure') || skill.includes('gcp') ||
        skill.includes('cloud') || skill.includes('docker') || skill.includes('kubernetes') ||
        skill.includes('devops') || skill.includes('ci/cd')) {
      return 'cloud';
    }
    
    if (skill.includes('android') || skill.includes('ios') || skill.includes('flutter') ||
        skill.includes('react native') || skill.includes('mobile') || skill.includes('swift') ||
        skill.includes('kotlin')) {
      return 'mobile';
    }
    
    return 'other';
  }, []); // Empty dependency array since this function doesn't depend on any props or state

  useEffect(() => {
    if (user && !hasPopulatedForm.current) {
      setFormData(prev => ({
        ...prev,
        title: user.user_name || '',
        location: '',
        response_time: 'Within 24 hours',
        links: '',
        skills: user.profile?.skills?.map(skill => ({
          name: skill,
          category: categorizeSkill(skill)
        })) || [],
        languages: [],
        projects: [],
        certifications: []
      }));
      setProfileLoading(false);
      hasPopulatedForm.current = true;
    } else if (!user) {
      setProfileLoading(true);
    }
  }, [user, categorizeSkill]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setSuccess('');

    try {
      // Single API call with all portfolio data
      const response = await axiosInstance.post('/portfolio/create/', formData);
      
      setSuccess('Portfolio created successfully! You can now view and manage your portfolio.');
      setTimeout(() => router.push('/portfolios'), 2000);
    } catch (err: any) {
      console.error('Portfolio creation error:', err);
      
      // Handle field-specific errors
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const newErrors: FieldErrors = {};
        
        // Parse field-specific errors
        if (typeof details === 'object') {
          Object.keys(details).forEach(key => {
            if (key === 'title') {
              newErrors.title = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'location') {
              newErrors.location = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'response_time') {
              newErrors.response_time = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'links') {
              newErrors.links = Array.isArray(details[key]) ? details[key][0] : details[key];
            }
          });
        } else if (typeof details === 'string') {
          newErrors.general = details;
        }
        
        setFieldErrors(newErrors);
      } else {
        setFieldErrors({ general: err.response?.data?.error || 'Failed to create portfolio' });
      }
    } finally {
      setLoading(false);
    }
  }, [formData, router]);

  const addSkill = useCallback(() => {
    if (newSkill.name.trim()) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, { ...newSkill }]
      }));
      setNewSkill({ name: '', category: 'frontend' });
    }
  }, [newSkill]);

  const removeSkill = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  }, []);

  const addLanguage = useCallback(() => {
    const languageName = newLanguage.name === 'custom' ? customLanguage : newLanguage.name;
    if (languageName.trim() && newLanguage.proficiency.trim()) {
      setFormData(prev => ({
        ...prev,
        languages: [...prev.languages, { name: languageName, proficiency: newLanguage.proficiency }]
      }));
      setNewLanguage({ name: '', proficiency: 'conversational' });
      setCustomLanguage(''); // Clear custom language input
    }
  }, [newLanguage, customLanguage]);

  const removeLanguage = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  }, []);

  const addProject = () => {
    if (newProject.title.trim() && newProject.description.trim()) {
      // Validate project URL if provided
      if (newProject.project_url && !isValidUrl(newProject.project_url)) {
        alert('Please enter a valid URL for the project');
        return;
      }
      
      // Handle empty image
      const projectToAdd = {
        ...newProject,
        image: newProject.image || undefined
      };
      
      setFormData(prev => ({
        ...prev,
        projects: [...prev.projects, projectToAdd]
      }));
      setNewProject({
        title: '',
        category: '',
        description: '',
        image: undefined,
        project_url: '',
        completion_date: ''
      });
    }
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const removeProject = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  }, []);

  const addCertification = useCallback(() => {
    if (newCertification.name.trim() && newCertification.organization.trim()) {
      if (newCertification.certificate_url && !isValidUrl(newCertification.certificate_url)) {
        alert('Please enter a valid URL for the certificate');
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        certifications: [
          ...prev.certifications,
          {
            ...newCertification,
            expiry_date: newCertification.expiry_date || null,
            issue_date: newCertification.issue_date || null,
            certificate_url: newCertification.certificate_url || null
          }
        ]
      }));
      setNewCertification({
        name: '',
        organization: '',
        issue_date: '',
        expiry_date: '',
        certificate_url: ''
      });
    }
  }, [newCertification]);

  const removeCertification = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  }, []);

  const handleSkillKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  }, [addSkill]);

  const handleLanguageKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (newLanguage.name === 'custom' && customLanguage.trim()) {
        addLanguage();
      } else if (newLanguage.name && newLanguage.name !== 'custom') {
        addLanguage();
      }
    }
  }, [addLanguage, newLanguage.name, customLanguage]);

  if (!mounted) return null;

  if (profileLoading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen pt-20 ${theme === 'light' ? 'bg-gray-50' : 'bg-black'}`}>
          <div className="max-w-6xl mx-auto px-4 py-8">
            <div className={`rounded-2xl shadow-xl p-8 ${theme === 'light' ? 'bg-white' : 'bg-neutral-900 border border-gray-600'}`}>
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
                  <p className={`text-lg ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Loading your profile data...
                  </p>
                </div>
              </div>
            </div>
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
                <div className="flex items-center gap-4">
                  <Button
                    onClick={() => router.back()}
                    variant="ghost"
                    className="p-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <div>
                    <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                      Create Portfolio
                    </h1>
                    <p className={`mt-2 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Showcase your skills and experience to potential clients
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Creating...' : 'Create Portfolio'}
                </Button>
              </div>
            </div>

            {/* Error/Success Messages */}
            {fieldErrors.general && (
              <div className="mx-8 mt-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                {fieldErrors.general}
              </div>
            )}
            {success && (
              <div className="mx-8 mt-4 p-4 bg-green-50 border border-green-200 text-green-600 rounded-lg">
                {success}
              </div>
            )}
            {user && (
              <div className="mx-8 mt-4 p-4 bg-cyan-50 border border-cyan-200 text-cyan-600 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Your basic profile information has been pre-filled. You can modify any fields and add your skills, projects, and more.</span>
                </div>
              </div>
            )}

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="p-8">
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Basic Information */}
                <div className="space-y-6">
                  <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Basic Information
                  </h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Portfolio Title
                      </label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        placeholder="e.g., Senior Full-Stack Developer"
                        className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                        required
                      />
                      {fieldErrors.title && (
                        <p className="text-red-500 text-xs mt-1">{fieldErrors.title}</p>
                      )}
                    </div>



                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Location
                      </label>
                      <Input
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        placeholder="e.g., New York, NY or Remote"
                        className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                      />
                      {fieldErrors.location && (
                        <p className="text-red-500 text-xs mt-1">{fieldErrors.location}</p>
                      )}
                    </div>



                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Response Time
                      </label>
                      <Input
                        value={formData.response_time}
                        onChange={(e) => setFormData({...formData, response_time: e.target.value})}
                        placeholder="e.g., Within 2 hours"
                        className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                      />
                      {fieldErrors.response_time && (
                        <p className="text-red-500 text-xs mt-1">{fieldErrors.response_time}</p>
                      )}
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-2 ${theme === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                        Portfolio Links
                      </label>
                      <Input
                        value={formData.links}
                        onChange={(e) => setFormData({...formData, links: e.target.value})}
                        placeholder="e.g., https://yourportfolio.com"
                        className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                      />
                      {fieldErrors.links && (
                        <p className="text-red-500 text-xs mt-1">{fieldErrors.links}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Skills & Languages */}
                <div className="space-y-6">
                  <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                    Skills & Languages
                  </h2>
                  
                  {/* Skills */}
                  <div className="space-y-4">
                    <h3 className={`text-lg font-medium ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                      Skills
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <Input
                          value={newSkill.name}
                          onChange={(e) => setNewSkill({...newSkill, name: e.target.value})}
                          onKeyPress={handleSkillKeyPress}
                          placeholder="Add a skill"
                          className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                        />
                        <select
                          value={newSkill.category}
                          onChange={(e) => setNewSkill({...newSkill, category: e.target.value})}
                          className={`px-3 py-2 rounded-md border text-sm ${
                            theme === 'light' 
                              ? 'bg-white border-gray-300 text-gray-900' 
                              : 'bg-neutral-800 border-gray-600 text-white'
                          }`}
                        >
                          {skillCategories.map((category, index) => (
                            <option key={index} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          onClick={addSkill}
                          size="sm"
                          className="bg-cyan-500 hover:bg-cyan-600 text-white"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {formData.skills.map((skill, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${
                              theme === 'light' ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-900 text-cyan-300'
                            }`}
                          >
                            <span className="flex items-center gap-1">
                              {skillCategories.find(cat => cat.name === skill.category)?.icon}
                              {skill.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSkill(index)}
                              className="hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="space-y-4">
                    <h3 className={`text-lg font-medium ${theme === 'light' ? 'text-gray-800' : 'text-gray-200'}`}>
                      Languages
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <select
                            value={newLanguage.name}
                            onChange={(e) => setNewLanguage({...newLanguage, name: e.target.value})}
                            className={`w-full px-3 py-2 rounded-md border text-sm ${
                              theme === 'light' 
                                ? 'bg-white border-gray-300 text-gray-900' 
                                : 'bg-neutral-800 border-gray-600 text-white'
                            }`}
                          >
                            <option value="">Select a language</option>
                            {commonLanguages.map((language, index) => (
                              <option key={index} value={language}>
                                {language}
                              </option>
                            ))}
                            <option value="custom">Other (Custom)</option>
                          </select>
                        </div>
                        {newLanguage.name === 'custom' && (
                          <Input
                            value={customLanguage}
                            onChange={(e) => setCustomLanguage(e.target.value)}
                            onKeyPress={handleLanguageKeyPress}
                            placeholder="Enter custom language"
                            className={`w-32 ${theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}`}
                          />
                        )}
                        <select
                          value={newLanguage.proficiency}
                          onChange={(e) => setNewLanguage({...newLanguage, proficiency: e.target.value})}
                          className={`px-3 py-2 rounded-md border text-sm ${
                            theme === 'light' 
                              ? 'bg-white border-gray-300 text-gray-900' 
                              : 'bg-neutral-800 border-gray-600 text-white'
                          }`}
                        >
                          <option value="">Select proficiency</option>
                          {proficiencyLevels.map((level, index) => (
                            <option key={index} value={level}>
                              {level}
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          onClick={addLanguage}
                          size="sm"
                          className="bg-cyan-500 hover:bg-cyan-600 text-white"
                          disabled={!newLanguage.name || !newLanguage.proficiency}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {formData.languages.map((language, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${
                              theme === 'light' ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-900 text-cyan-300'
                            }`}
                          >
                            {language.name} ({language.proficiency})
                            <button
                              type="button"
                              onClick={() => removeLanguage(index)}
                              className="hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Projects Section */}
              <div className="mt-8 space-y-6">
                <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  Projects
                </h2>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    value={newProject.title}
                    onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                    placeholder="Project title"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                  <Input
                    value={newProject.category}
                    onChange={(e) => setNewProject({...newProject, category: e.target.value})}
                    placeholder="Category"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                </div>
                
                <Textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  placeholder="Project description"
                  rows={3}
                  className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                />
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    value={newProject.project_url}
                    onChange={(e) => setNewProject({...newProject, project_url: e.target.value})}
                    placeholder="Project URL"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                  <Input
                    type="date"
                        style={{colorScheme: theme}}
                    value={newProject.completion_date}
                    onChange={(e) => setNewProject({...newProject, completion_date: e.target.value})}
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                </div>
                
                <Button
                  type="button"
                  onClick={addProject}
                  variant="secondary"
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Project
                </Button>

                {/* Display Projects */}
                <div className="grid md:grid-cols-2 gap-4">
                  {formData.projects.map((project, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-neutral-800 border-gray-600'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                          {project.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeProject(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        {project.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${theme === 'light' ? 'bg-gray-200 text-gray-700' : 'bg-gray-700 text-gray-300'}`}>
                          {project.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications Section */}
              <div className="mt-8 space-y-6">
                <h2 className={`text-xl font-semibold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                  Certifications
                </h2>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    value={newCertification.name}
                    onChange={(e) => setNewCertification({...newCertification, name: e.target.value})}
                    placeholder="Certification name"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                  <Input
                    value={newCertification.organization}
                    onChange={(e) => setNewCertification({...newCertification, organization: e.target.value})}
                    placeholder="Issuing organization"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    type="date"
                    value={newCertification.issue_date}
                        style={{colorScheme: theme}}
                    onChange={(e) => setNewCertification({...newCertification, issue_date: e.target.value})}
                    placeholder="Issue date"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                  <Input
                    type="date"
                    value={newCertification.expiry_date}
                        style={{colorScheme: theme}}
                    onChange={(e) => setNewCertification({...newCertification, expiry_date: e.target.value})}
                    placeholder="Expiry date (optional)"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                </div>
                
                <Input
                  type="url"
                  value={newCertification.certificate_url}
                  onChange={(e) => setNewCertification({...newCertification, certificate_url: e.target.value})}
                  placeholder="Certificate URL (optional)"
                  className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                />
                
                <Button
                  type="button"
                  onClick={addCertification}
                  variant="secondary"
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Certification
                </Button>

                {/* Display Certifications */}
                <div className="grid md:grid-cols-2 gap-4">
                  {formData.certifications.map((certification, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-neutral-800 border-gray-600'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className={`font-medium ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>
                          {certification.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeCertification(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className={`text-sm ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                        {certification.organization}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded ${theme === 'light' ? 'bg-gray-200 text-gray-700' : 'bg-gray-700 text-gray-300'}`}>
                          {certification.issue_date}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </>
  );
} 