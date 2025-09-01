'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { IconInput } from '@/components/ui/icon-input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import axios from 'axios';
import { useTheme } from '@/context/ThemeContext';
import Navbar from '@/components/layout/Navbar';

type Step = 'email' | 'otp' | 'reset';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const router = useRouter();
  const { theme, mounted } = useTheme();

  if (!mounted) return null;

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1/'}users/forgot-password/`, {
        email: email
      });
      setMessage(response.data.message || 'OTP sent successfully!');
      setStep('otp');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1/'}users/forgot-password/verify-otp/`, {
        email: email,
        otp: otp
      });
      setMessage(response.data.message || 'OTP verified successfully!');
      setStep('reset');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1/'}users/forgot-password/reset-password/`, {
        email: email,
        new_password: newPassword
      });
      setMessage(response.data.message || 'Password reset successfully!');
      setTimeout(() => router.push('/auth/login'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const renderEmailStep = () => (
    <form onSubmit={handleSendOTP} className="space-y-6">
      <div>
        <label className={`block text-sm font-medium mb-2 ${
          theme === 'light' ? 'text-gray-700' : 'text-gray-300'
        }`}>
          Email Address
        </label>
        <IconInput
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          icon={<Mail className="w-5 h-5" />}
          required
        />
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#EF4444] text-sm bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-lg p-3"
        >
          {error}
        </motion.div>
      )}

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#10B981] text-sm bg-[#10B981]/10 border border-[#10B981]/20 rounded-lg p-3"
        >
          {message}
        </motion.div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full bg-[#6366F1] text-white py-3 rounded-lg font-medium hover:bg-[#4F46E5] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Sending OTP...
          </div>
        ) : (
          <>
            Send OTP
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </motion.button>
    </form>
  );

  const renderOTPStep = () => (
    <form onSubmit={handleVerifyOTP} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[#A8B2C1] mb-2">
          Enter OTP
        </label>
        <IconInput
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter 6-digit OTP"
          icon={<Mail className="w-5 h-5" />}
          maxLength={6}
          required
        />
        <p className="text-xs text-[#A8B2C1] mt-1">
          We&apos;ve sent a 6-digit code to {email}
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#EF4444] text-sm bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-lg p-3"
        >
          {error}
        </motion.div>
      )}

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#10B981] text-sm bg-[#10B981]/10 border border-[#10B981]/20 rounded-lg p-3"
        >
          {message}
        </motion.div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full bg-[#6366F1] text-white py-3 rounded-lg font-medium hover:bg-[#4F46E5] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Verifying OTP...
          </div>
        ) : (
          <>
            Verify OTP
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </motion.button>
    </form>
  );

  const renderResetStep = () => (
    <form onSubmit={handleResetPassword} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[#A8B2C1] mb-2">
          New Password
        </label>
        <IconInput
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
          icon={<Lock className="w-5 h-5" />}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#A8B2C1] mb-2">
          Confirm Password
        </label>
        <IconInput
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          icon={<Lock className="w-5 h-5" />}
          required
        />
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#EF4444] text-sm bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-lg p-3"
        >
          {error}
        </motion.div>
      )}

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[#10B981] text-sm bg-[#10B981]/10 border border-[#10B981]/20 rounded-lg p-3"
        >
          {message}
        </motion.div>
      )}

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full bg-[#6366F1] text-white py-3 rounded-lg font-medium hover:bg-[#4F46E5] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Resetting Password...
          </div>
        ) : (
          <>
            Reset Password
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </motion.button>
    </form>
  );

  const getStepTitle = () => {
    switch (step) {
      case 'email':
        return 'Forgot Password';
      case 'otp':
        return 'Verify OTP';
      case 'reset':
        return 'Reset Password';
      default:
        return 'Forgot Password';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'email':
        return 'Enter your email address to receive a reset code';
      case 'otp':
        return 'Enter the 6-digit code sent to your email';
      case 'reset':
        return 'Enter your new password';
      default:
        return 'Enter your email address to receive a reset code';
    }
  };

  return (
    <>
    <Navbar/>
    <div className={`min-h-screen ${theme === 'light' ? 'bg-gray-50' : 'bg-black'} flex items-center justify-center p-4`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className={`${theme === 'light' ? 'bg-gray-200' : 'bg-zinc-900'} border ${theme === 'light' ? 'border-gray-200' : 'border-gray-700'} rounded-lg p-8 shadow-lg w-full max-w-md`}
      >
        <div className="text-center mb-8">
          <h1 className={`text-2xl font-bold ${theme === "dark"?"text-white":"text-black"} mb-2`}>{getStepTitle()}</h1>
          <p className={`${theme==="dark"?"text-[#A8B2C1]":"text-gray-600"}`}>{getStepDescription()}</p>
        </div>

        {step !== 'email' && (
          <Button
            onClick={() => {
              if (step === 'otp') {
                setStep('email');
                setOtp('');
                setError('');
                setMessage('');
              } else if (step === 'reset') {
                setStep('otp');
                setNewPassword('');
                setConfirmPassword('');
                setError('');
                setMessage('');
              }
            }}
            variant="secondary"
            className="mb-6 w-full border-[#2D3139] text-[#A8B2C1] hover:bg-[#2D3139]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        )}

        {step === 'email' && renderEmailStep()}
        {step === 'otp' && renderOTPStep()}
        {step === 'reset' && renderResetStep()}

        <div className="mt-6 text-center">
          <p className="text-[#A8B2C1] text-sm">
            Remember your password?
            <Link 
              href="/auth/login" 
              className="text-[#6366F1] hover:text-[#4F46E5] font-medium transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
    </>
  );
} 