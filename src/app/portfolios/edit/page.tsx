'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Save,
  CheckCircle,
  Code,
  Palette,
  Database,
  Cloud,
  Smartphone,
  Globe,
  Plus,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';
import { 
  PortfolioCertification, 
  Portfolio, 
  PortfolioSkill, 
  PortfolioLanguage, 
  PortfolioProject 
} from '@/app/portfolios/types/portfolio';

// Omit uuid from child objects since they'll be generated on the server
interface PortfolioFormData {
  title: string;
  location: string;
  response_time: string;
  links: string;
  skills: Array<Omit<PortfolioSkill, 'uuid'>>;
  languages: Array<Omit<PortfolioLanguage, 'uuid'>>;
  projects: Array<Omit<PortfolioProject, 'uuid'>>;
  certifications: Array<Omit<PortfolioCertification, 'uuid'>>;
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

const commonLanguages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian', 
  'Chinese (Mandarin)', 'Chinese (Cantonese)', 'Japanese', 'Korean', 'Arabic', 
  'Hindi', 'Bengali', 'Urdu', 'Turkish', 'Dutch', 'Swedish', 'Norwegian', 
  'Danish', 'Finnish', 'Polish', 'Czech', 'Hungarian', 'Romanian', 'Bulgarian',
  'Greek', 'Hebrew', 'Thai', 'Vietnamese', 'Indonesian', 'Malay', 'Filipino'
];

const proficiencyLevels = [
  'native',
  'conversational',
  'basic'
];

export default function EditPortfolioPage() {
  const { theme, mounted } = useTheme();
  const { isAuthenticated } = useAuthContext();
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
  const [fetching, setFetching] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState('');

  // Form section states
  const [newSkill, setNewSkill] = useState<Omit<PortfolioSkill, 'uuid'>>({ name: '', category: 'frontend' });
  const [newLanguage, setNewLanguage] = useState<Omit<PortfolioLanguage, 'uuid'>>({ name: '', proficiency: 'conversational' });
  const [customLanguage, setCustomLanguage] = useState('');
    const [newProject, setNewProject] = useState<Omit<PortfolioProject, 'uuid'>>({
    title: '',
    category: '',
    description: '',
    image: undefined,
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

  const fetchPortfolio = useCallback(async () => {
    try {
      setFetching(true);
      const response = await axiosInstance.get('/portfolio/my/');
      const portfolioData = response.data.portfolio;
      
      // Map the data to our form data structure, omitting uuids
      setFormData({
        title: portfolioData.title || '',
        location: portfolioData.location || '',
        response_time: portfolioData.response_time || '',
        links: portfolioData.links || '',
        skills: (portfolioData.skills as PortfolioSkill[] || []).map(skill => ({
          name: skill.name,
          category: skill.category
        })),
        languages: (portfolioData.languages as PortfolioLanguage[] || []).map(lang => ({
          name: lang.name,
          proficiency: lang.proficiency
        })),
        projects: (portfolioData.projects as PortfolioProject[] || []).map(project => ({
          title: project.title,
          category: project.category,
          description: project.description,
          image: project.image,
          project_url: project.project_url,
          completion_date: project.completion_date
        })),
        certifications: (portfolioData.certifications as PortfolioCertification[] || []).map(cert => ({
          name: cert.name,
          organization: cert.organization,
          issue_date: cert.issue_date,
          expiry_date: cert.expiry_date,
          certificate_url: cert.certificate_url
        }))
      });
    } catch (err: any) {
      console.error('Failed to fetch portfolio:', err);
      if (err.response?.status === 404) {
        // Portfolio doesn't exist, redirect to create
        router.push('/portfolios/create');
        return;
      }
      setFieldErrors({ general: 'Failed to load portfolio' });
    } finally {
      setFetching(false);
    }
  }, [router]); // Added router to dependencies

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    fetchPortfolio();
  }, [isAuthenticated, fetchPortfolio, router]); // Added missing dependencies

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setSuccess('');

    try {
      // Single API call to update portfolio
      const response = await axiosInstance.put('/portfolio/update/', formData);
      
      setSuccess('Portfolio updated successfully!');
      setTimeout(() => router.push('/portfolio/my'), 2000);
    } catch (err: any) {
      console.error('Portfolio update error:', err);
      
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const newErrors: FieldErrors = {};
        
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
        setFieldErrors({ general: err.response?.data?.error || 'Failed to update portfolio' });
      }
    } finally {
      setLoading(false);
    }
  }, [formData, router]);

  const addSkill = useCallback(() => {
    if (newSkill.name.trim()) {
      const newSkillItem: Omit<PortfolioSkill, 'uuid'> = {
        name: newSkill.name,
        category: newSkill.category
      };
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkillItem]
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

  const addLanguage = () => {
    const languageName = newLanguage.name === 'custom' ? customLanguage : newLanguage.name;
    if (languageName.trim() && newLanguage.proficiency.trim()) {
      const newLang: Omit<PortfolioLanguage, 'uuid'> = {
        name: languageName,
        proficiency: newLanguage.proficiency
      };
      setFormData(prev => ({
        ...prev,
        languages: [...prev.languages, newLang]
      }));
      setNewLanguage({ name: '', proficiency: 'conversational' });
      setCustomLanguage('');
    }
  };

  const removeLanguage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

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

  const removeProject = (index: number) => {
    setFormData(prev => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index)
    }));
  };

const addCertification = useCallback(() => {
    if (newCertification.name.trim() && newCertification.organization.trim()) {
      if (newCertification.certificate_url && !isValidUrl(newCertification.certificate_url)) {
        alert('Please enter a valid URL for the certificate');
        return;
      }
      const newCert: Omit<PortfolioCertification, 'uuid'> = {
        name: newCertification.name,
        organization: newCertification.organization,
        issue_date: newCertification.issue_date || '',
        expiry_date: newCertification.expiry_date || undefined,
        certificate_url: newCertification.certificate_url || undefined
      };
      setFormData(prev => ({
        ...prev,
        certifications: [...prev.certifications, newCert]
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

  const removeCertification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  };

  const handleSkillKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const handleLanguageKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (newLanguage.name === 'custom' && customLanguage.trim()) {
        addLanguage();
      } else if (newLanguage.name && newLanguage.name !== 'custom') {
        addLanguage();
      }
    }
  };

  if (!mounted) return null;

  if (fetching) {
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
                    Loading your portfolio...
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
                      Edit Portfolio
                    </h1>
                    <p className={`mt-2 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>
                      Update your portfolio information and showcase your latest work
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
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
                              theme === 'light' ? 'bg-blue-100 text-blue-800' : 'bg-blue-900 text-blue-300'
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
                    type="url"
                    value={newProject.project_url}
                    onChange={(e) => setNewProject({...newProject, project_url: e.target.value})}
                    placeholder="https://example.com"
                    className={theme === 'light' ? 'bg-white border-gray-300' : 'bg-neutral-800 border-gray-600 text-white'}
                  />
                  <Input
                    type="date"
                    value={newProject.completion_date}
                        style={{colorScheme: theme}}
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