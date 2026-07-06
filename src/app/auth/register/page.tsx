'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Briefcase, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { IconInput } from '@/components/ui/icon-input';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

interface FormData {
  user_name: string;
  email: string;
  password: string;
  password2: string;
  phone_number: string;
  profile: {
    bio: string;
    skills: string[];
    hourly_rate: number;
  };
}

interface FieldErrors {
  user_name?: string;
  email?: string;
  password?: string;
  password2?: string;
  phone_number?: string;
  general?: string;
}

export default function RegisterPage() {
  const [formData, setFormData] = useState<FormData>({
    user_name: '',
    email: '',
    password: '',
    password2: '',
    phone_number: '',
    profile: {
      bio: '',
      skills: [],
      hourly_rate: 0
    }
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const { register, isAuthenticated, isLoading } = useAuthContext();
  const { theme, mounted } = useTheme();

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated() && !isLoading) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setFieldErrors({});
    
    // Client-side validation
    if (formData.password !== formData.password2) {
      setFieldErrors({ password2: 'Passwords do not match' });
      return;
    }

    if (formData.password.length < 8) {
      setFieldErrors({ password: 'Password must be at least 8 characters long' });
      return;
    }

    try {
      setLoading(true);
      
      await register({
        user_name: formData.user_name,
        email: formData.email,
        password: formData.password,
        role: 'freelancer'
      });
      
      router.push('/');
    } catch (err: any) {
      console.error('Registration error:', err);
      
      // Handle field-specific errors
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const newErrors: FieldErrors = {};
        
        // Parse field-specific errors
        if (typeof details === 'object') {
          Object.keys(details).forEach(key => {
            if (key === 'user_name') {
              newErrors.user_name = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'email') {
              newErrors.email = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'password') {
              newErrors.password = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'phone_number') {
              newErrors.phone_number = Array.isArray(details[key]) ? details[key][0] : details[key];
            }
          });
        } else if (typeof details === 'string') {
          newErrors.general = details;
        }
        
        setFieldErrors(newErrors);
      } else {
        setFieldErrors({ general: err.message || 'Registration failed' });
      }
    } finally {
      setLoading(false);
    }
  };

  if(!mounted) return null;
  if (mounted && isLoading) {
    return (
      <>
      <Navbar/>
      <div className={`min-h-screen ${theme === 'light' ? 'bg-gray-50' : 'bg-black'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className={`mt-4 ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Loading...</p>
        </div>
      </div>
      </>
    );
  }

  return (
    <>
    <Navbar/>
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      theme === 'light' ? 'bg-gray-50' : 'bg-black'
    }`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className={`rounded-2xl p-8 border ${
          theme === 'light' 
            ? 'bg-gray-200 border-gray-200' 
            : 'bg-zinc-900 border-gray-800'
        }`}>
          <div className="text-center mb-8">
            <h1 className={`text-3xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'} mb-2`}>Create Account</h1>
            <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>Join our freelance community</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <IconInput
              icon={<User className="w-5 h-5" />}
              type="text"
              placeholder="Full Name"
              value={formData.user_name}
              onChange={(e) => setFormData({ ...formData, user_name: e.target.value })}
              required
              error={fieldErrors.user_name}
            />

            <IconInput
              icon={<Mail className="w-5 h-5" />}
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              error={fieldErrors.email}
            />

            <div className="relative">
              <IconInput
                icon={<Lock size={20} />}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                error={fieldErrors.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                  theme === 'light' ? 'text-gray-600 hover:text-gray-800' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

              

            <div className="relative">
              <IconInput
                icon={<Lock size={20} />}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={formData.password2}
                onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
                required
                error={fieldErrors.password2}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className={`absolute right-3 top-1/2 -translate-y-1/2 ${
                  theme === 'light' ? 'text-gray-600 hover:text-gray-800' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            <IconInput
              icon={<Briefcase className="w-5 h-5" />}
              type="tel"
              placeholder="Phone Number"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              error={fieldErrors.phone_number}
            />

            {fieldErrors.general && (
              <div className={`px-4 py-3 rounded-lg text-sm border ${
                theme === 'light'
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-red-900/20 border-red-800 text-red-400'
              }`}>
                {fieldErrors.general}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
                theme === 'light'
                ? 'bg-cyan-600 hover:bg-cyan-700 text-white'
                : 'bg-cyan-500 hover:bg-cyan-400 text-white'
            }`}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
              Already have an account?{' '}
              <Link 
                href="/auth/login" 
                className={`${theme === 'light' ? 'text-cyan-600 hover:text-cyan-700' : 'text-cyan-400 hover:text-cyan-500'} font-semibold`}
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
    </>
  );
} 