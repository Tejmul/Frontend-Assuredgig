'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { IconInput } from '@/components/ui/icon-input';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';

interface FormData {
  email: string;
  password: string;
}

interface FieldErrors {
  email?: string;
  password?: string;
  general?: string;
}

export default function LoginPage() {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: ''
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login, isAuthenticated, isLoading, user } = useAuthContext();
  const { theme, mounted } = useTheme();

  useEffect(() => {
    const checkExistingAuth = async () => {
      try {
        await isAuthenticated();
      } catch (error) {
        console.error('Auth check error:', error);
      } finally {
        setCheckingAuth(false);
      }
    };
    checkExistingAuth();
  }, [router, isAuthenticated]);

  // If already authenticated, redirect
  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setLoading(true);

    try {
      await login({
        email: formData.email,
        password: formData.password
      });
      
      router.push('/');
    } catch (err: any) {
      console.error('Login Error:', err);
      
      // Handle field-specific errors
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        const newErrors: FieldErrors = {};
        
        // Parse field-specific errors
        if (typeof details === 'object') {
          Object.keys(details).forEach(key => {
            if (key === 'email') {
              newErrors.email = Array.isArray(details[key]) ? details[key][0] : details[key];
            } else if (key === 'password') {
              newErrors.password = Array.isArray(details[key]) ? details[key][0] : details[key];
            }
          });
        } else if (typeof details === 'string') {
          newErrors.general = details;
        }
        
        setFieldErrors(newErrors);
      } else {
        setFieldErrors({ general: err.message || 'Login failed. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking authentication
  if(!mounted) return null;
  if (mounted && checkingAuth) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${
        theme === 'light' ? 'bg-gray-50' : 'bg-black'
      }`}>
        <div className={theme === 'light' ? 'text-gray-900' : 'text-white'}>
          Checking authentication...
        </div>
      </div>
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
        transition={{ delay: 0.3, duration: 0.5 }}
        className={`rounded-lg p-8 shadow-lg w-full max-w-md ${
          theme === 'light' 
            ? 'bg-gray-200 border border-gray-200' 
            : 'bg-zinc-900 border border-gray-800'
        }`}
      >
        <div className="text-center mb-8">
          <h1 className={`text-2xl font-bold mb-2 ${
            theme === 'light' ? 'text-gray-900' : 'text-white'
          }`}>Welcome Back</h1>
          <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-400'}>
            Sign in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-300'
            }`}>
              Email
            </label>
            <IconInput
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter your email"
              icon={<Mail className="w-5 h-5" />}
              required
              error={fieldErrors.email}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-300'
            }`}>
              Password
            </label>
            <div className="relative">
              <IconInput
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
                icon={<Lock className="w-5 h-5" />}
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
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Link 
              href="/auth/forgot-password" 
              className={`text-sm transition-colors ${
                theme === 'light' 
                  ? 'text-blue-600 hover:text-blue-700' 
                  : 'text-blue-400 hover:text-blue-300'
              }`}
            >
              Forgot password?
            </Link>
          </div>

          {fieldErrors.general && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-sm rounded-lg p-3 ${
                theme === 'light'
                  ? 'text-red-600 bg-red-50 border border-red-200'
                  : 'text-red-400 bg-red-900/20 border border-red-800'
              }`}
            >
              {fieldErrors.general}
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
              theme === 'light'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-blue-500 hover:bg-blue-400 text-white'
            }`}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Signing in...
              </div>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <p className={`text-sm ${
            theme === 'light' ? 'text-gray-600' : 'text-gray-400'
          }`}>
            Don&apos;t have an account?{' '}
            <Link 
              href="/auth/register" 
              className={`font-medium transition-colors ${
                theme === 'light'
                  ? 'text-blue-600 hover:text-blue-700'
                  : 'text-blue-400 hover:text-blue-300'
              }`}
            >
              Sign up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
    </>
  );
}