'use client';
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axios';
import Navbar from '@/components/layout/Navbar';

const categories = [
    'Web Development',
    'Mobile Development',
    'Design',
    'Writing',
    'Marketing',
    'Data Science',
    'AI & Machine Learning',
    'Animation',
    'Video Editing',
];

const availableTags = [
    'React',
    'TypeScript',
    'Node.js',
    'Python',
    'Django',
    'AWS',
    'UI/UX',
    'Figma',
    'Adobe XD',
    'SEO',
    'Data Analysis',
    'Machine Learning'
];

interface GigFormData {
  client_name: string;
  title: string;
  description: string;
  skills_required: string;
  budget: string;
  project_type: string;
  duration: string;
  deadline: string;
  status: string;
  tags: string;
  category: string;
  difficulty: string;
  featured: boolean;
  location: string;
}

interface FieldErrors {
  client_name?: string;
  title?: string;
  description?: string;
  skills_required?: string;
  budget?: string;
  project_type?: string;
  duration?: string;
  deadline?: string;
  category?: string;
  difficulty?: string;
  location?: string;
  general?: string;
}

export default function NewGigPage() {
  const {theme, mounted} = useTheme();
  const { isAuthenticated, isLoading } = useAuthContext();
  const router = useRouter();
  const [form, setForm] = useState<GigFormData>({
    client_name: '',
    title: '',
    description: '',
    skills_required: '',
    budget: '',
    project_type: 'fixed',
    duration: '',
    deadline: '',
    status: 'open',
    tags: '',
    category: '',
    difficulty: 'beginner',
    featured: false,
    location: '',
  });
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showCustomSkillInput, setShowCustomSkillInput] = useState(false);
  const [customSkill, setCustomSkill] = useState('');

  // Authentication check
  useEffect(() => {
    if (mounted && !isLoading && !isAuthenticated()) {
      router.push('/auth/login');
    }
  }, [mounted, isLoading, isAuthenticated, router]);

  if (!mounted || isLoading) {
    return null;
  }

  if (!isAuthenticated()) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear field error when user starts typing
    if (fieldErrors[e.target.name as keyof FieldErrors]) {
      setFieldErrors(prev => ({ ...prev, [e.target.name]: undefined }));
    }
  };

  const handleTagSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagSearch(e.target.value);
    setShowTagDropdown(true);
  };

  const handleTagSelect = (tag: string) => {
    if (tag === 'Other') {
      setShowCustomSkillInput(true);
      setShowTagDropdown(false);
      return;
    }
    
    if (!selectedTags.includes(tag)) {
      const newTags = [...selectedTags, tag];
      setSelectedTags(newTags);
      setForm({ ...form, skills_required: newTags.join(', ') });
    }
    setTagSearch('');
    setShowTagDropdown(false);
  };

  const handleCustomSkillAdd = () => {
    if (customSkill.trim() && !selectedTags.includes(customSkill.trim())) {
      const newTags = [...selectedTags, customSkill.trim()];
      setSelectedTags(newTags);
      setForm({ ...form, skills_required: newTags.join(', ') });
      setCustomSkill('');
      setShowCustomSkillInput(false);
    }
  };

  const handleTagRemove = (tagToRemove: string) => {
    const newTags = selectedTags.filter(tag => tag !== tagToRemove);
    setSelectedTags(newTags);
    setForm({ ...form, skills_required: newTags.join(', ') });
  };

  const filteredTags = availableTags.filter(tag =>
    tag.toLowerCase().includes(tagSearch.toLowerCase()) &&
    !selectedTags.includes(tag)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setSuccess('');
    
    try {
      await axiosInstance.post('/client/create-gig/', {
        ...form,
        title: form.title,
        budget: Number(form.budget),
        skills_required: selectedTags,
        tags: selectedTags,
        category: form.category,
        difficulty: form.difficulty,
        featured: form.featured,
        location: form.location,
      });
      setSuccess('Gig posted successfully!');
      setForm({ // Reset form
        client_name: '', title: '', description: '', skills_required: '',
        budget: '', project_type: 'fixed', duration: '', deadline: '', status: 'open',
        tags: '', category: '', difficulty: 'beginner', featured: false, location: ''
      });
      setSelectedTags([]);
      setCustomSkill('');
      setShowCustomSkillInput(false);
      setTimeout(() => router.push('/gigs'), 1500); // Redirect on success
    } catch (err: any) {
      console.error('Gig creation error:', err);
      
      // Handle field-specific errors
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const newErrors: FieldErrors = {};
        
        // Parse field-specific errors
        if (typeof details === 'object') {
          Object.keys(details).forEach(key => {
            if (key === 'client_name') {
              newErrors.client_name = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'title') {
              newErrors.title = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'description') {
              newErrors.description = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'budget') {
              newErrors.budget = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'project_type') {
              newErrors.project_type = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'duration') {
              newErrors.duration = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'deadline') {
              newErrors.deadline = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'category') {
              newErrors.category = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'difficulty') {
              newErrors.difficulty = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'location') {
              newErrors.location = Array.isArray(details[key]) ? details[key][0] : details[key];
            }
          });
        } else if (typeof details === 'string') {
          newErrors.general = details;
        }
        
        setFieldErrors(newErrors);
      } else {
        setFieldErrors({ general: err.response?.data?.error || 'Failed to post gig' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Navbar />
    <div className={theme === 'light' ? 'min-h-screen w-full bg-white flex flex-col items-center justify-center py-16' : 'min-h-screen w-full bg-black flex flex-col items-center justify-center py-16'}>
      <div className={theme === 'light' ? 'w-full max-w-xl bg-white border border-cyan-200 rounded-2xl p-8 shadow-lg' : 'w-full max-w-xl bg-[#161b22] border border-[#23272e] rounded-2xl p-8 shadow-lg'}>
        <h1 className={theme === 'light' ? 'text-3xl font-bold text-cyan-600 mb-8 text-center' : 'text-3xl font-bold text-white mb-8 text-center'}>Post a New Gig</h1>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <Input 
              name="client_name" 
              value={form.client_name} 
              onChange={handleChange} 
              placeholder="Client Name" 
              required 
              className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} ${fieldErrors.client_name ? 'border-red-500' : ''}`} 
            />
            {fieldErrors.client_name && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.client_name}</p>
            )}
          </div>
          
          <div>
            <Input 
              name="title" 
              value={form.title} 
              onChange={handleChange} 
              placeholder="Title" 
              required 
              className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} ${fieldErrors.title ? 'border-red-500' : ''}`} 
            />
            {fieldErrors.title && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.title}</p>
            )}
          </div>
          
          <div>
            <Textarea 
              name="description" 
              value={form.description} 
              onChange={handleChange} 
              placeholder="Description" 
              required 
              className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black min-h-[100px]' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc] min-h-[100px]'} ${fieldErrors.description ? 'border-red-500' : ''}`} 
            />
            {fieldErrors.description && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.description}</p>
            )}
          </div>
           
          {/* Skills Search and Select */}
          <div className="relative">
            <Input
              value={tagSearch}
              onChange={handleTagSearch}
              onFocus={() => setShowTagDropdown(true)}
              placeholder="Search and select skills required..."
              className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
            />
            {showTagDropdown && (filteredTags.length > 0 || tagSearch === '') && (
              <div className={`absolute z-10 w-full mt-1 max-h-40 overflow-y-auto rounded-md shadow-lg ${theme === 'light' ? 'bg-white border border-gray-200' : 'bg-[#0d1117] border border-[#30363d]'}`}>
                {filteredTags.map((tag) => (
                  <div
                    key={tag}
                    onClick={() => handleTagSelect(tag)}
                    className={`px-3 py-2 cursor-pointer hover:bg-cyan-100 dark:hover:bg-[#30363d] ${theme === 'light' ? 'text-black' : 'text-white'}`}
                  >
                    {tag}
                  </div>
                ))}
                {filteredTags.length > 0 && (
                  <div
                    onClick={() => handleTagSelect('Other')}
                    className={`px-3 py-2 cursor-pointer hover:bg-cyan-100 dark:hover:bg-[#30363d] border-t ${theme === 'light' ? 'text-black border-gray-200' : 'text-white border-[#30363d]'}`}
                  >
                    + Add Other
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Custom Skill Input */}
          {showCustomSkillInput && (
            <div className="flex gap-2">
              <Input
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                placeholder="Enter custom skill..."
                className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCustomSkillAdd();
                  }
                }}
              />
              <Button
                type="button"
                onClick={handleCustomSkillAdd}
                className={theme === 'light' ? 'bg-cyan-500 text-white' : 'bg-cyan-500 text-white'}
              >
                Add
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setShowCustomSkillInput(false);
                  setCustomSkill('');
                }}
                className={theme === 'light' ? 'bg-gray-500 text-white' : 'bg-gray-500 text-white'}
              >
                Cancel
              </Button>
            </div>
          )}

          {/* Selected Skills Display */}
          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tag) => (
                <span
                  key={tag}
                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${theme === 'light' ? 'bg-cyan-100 text-cyan-800' : 'bg-cyan-900 text-cyan-200'}`}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleTagRemove(tag)}
                    className="ml-1 text-cyan-600 hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-200"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="relative w-full">
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className={
                (theme === 'light'
                  ? 'bg-white border-cyan-200 text-black'
                  : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]')
                + ' p-2 rounded w-full appearance-none pr-8'
              }
              style={{ minHeight: '40px' }}
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div
              className={
                "pointer-events-none absolute inset-y-0 right-3 flex items-center " +
                (theme === 'light' ? 'text-gray-400' : 'text-[#8b949e]')
              }
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                <path d="M7 8l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          <Input name="budget" value={form.budget} onChange={handleChange} placeholder="Budget (USD)" type="number" required className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} />
          
          {/* Difficulty Level */}
          <div className="relative w-full">
            <select
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
              required
              className={
                (theme === 'light'
                  ? 'bg-white border-cyan-200 text-black'
                  : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]')
                + ' p-2 rounded w-full appearance-none pr-8'
              }
              style={{ minHeight: '40px' }}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
            <div
              className={
                "pointer-events-none absolute inset-y-0 right-3 flex items-center " +
                (theme === 'light' ? 'text-gray-400' : 'text-[#8b949e]')
              }
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                <path d="M7 8l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          
          <div className="relative w-full">
            <select
              name="project_type"
              value={form.project_type}
              onChange={handleChange}
              required
              className={
                (theme === 'light'
                  ? 'bg-white border-cyan-200 text-black'
                  : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]')
                + ' p-2 rounded w-full appearance-none pr-8'
              }
              style={{ minHeight: '40px' }}
            >
              <option value="fixed">Fixed</option>
              <option value="hourly">Hourly</option>
            </select>
            <div
              className={
                "pointer-events-none absolute inset-y-0 right-3 flex items-center " +
                (theme === 'light' ? 'text-gray-400' : 'text-[#8b949e]')
              }
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                <path d="M7 8l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
            <div className="relative w-full">
              <Input 
              name="duration" 
              value={form.duration} 
              onChange={handleChange} 
              placeholder="Duration" 
              className={`${theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
              />
              <div className={
              "pointer-events-none absolute inset-y-0 right-3 flex items-center " +
              (theme === 'light' ? 'text-gray-400' : 'text-[#8b949e]')
              }>
              
              </div>
            </div>
            <div className="relative w-auto">
              <Input 
              name="deadline" 
              value={form.deadline} 
              onChange={handleChange} 
              placeholder="Deadline" 
              type="date" 
              style={{ colorScheme: theme }}
              className={`${theme === 'light' 
                ? 'bg-white border-cyan-200 text-black' 
                : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} pr-8`}
              />
              <div className={
              "pointer-events-none absolute inset-y-0 right-3 flex items-center " +
              (theme === 'light' ? 'text-gray-400' : 'text-[#8b949e]')
              }>
              
              </div>
            </div>
            <select name="status" value={form.status} onChange={handleChange} required className={theme === 'light' ? 'bg-white border-cyan-200 text-black p-2 rounded' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc] p-2 rounded'}>
            <option value="open">Open</option>
            <option value="close">Close</option>
          </select>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="featured"
              name="featured"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-gray-300 rounded"
            />
            <label htmlFor="featured" className="text-sm text-gray-700 dark:text-gray-300">Featured Gig</label>
          </div>
          <Input name="location" value={form.location} onChange={handleChange} placeholder="Location (e.g., Remote, On-site)" className={theme === 'light' ? 'bg-white border-cyan-200 text-black' : 'bg-[#0d1117] border-[#30363d] text-[#f0f6fc]'} />
          <Button type="submit" disabled={loading} className={theme === 'light' ? 'w-full bg-gradient-to-r from-cyan-400 to-cyan-500 text-white' : 'w-full bg-gradient-to-r from-cyan-400 to-cyan-500 text-white'}>
            {loading ? 'Posting...' : 'Post Gig'}
          </Button>
          {success && <div className="text-center text-green-600 dark:text-green-400">{success}</div>}
          {Object.keys(fieldErrors).length > 0 && (
            <div className="text-center text-red-600 dark:text-red-400">
              {fieldErrors.general || 'Please check the form for errors.'}
            </div>
          )}
        </form>
      </div>
    </div>
    </>
  );
} 