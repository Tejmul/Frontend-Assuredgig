'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, LogIn, UserPlus, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { useAuthContext } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

/**
 * Wrap any protected page/segment. Instead of firing API calls that 401 and
 * hard-redirect, it shows a friendly "sign in to continue" gate with
 * Register / Login CTAs. Children render only once the user is authenticated.
 */
export default function RequireAuth({
  children,
  title = 'Sign in to continue',
  message = 'You need an account to view this page. Create one in seconds or log in to pick up where you left off.',
}: {
  children: React.ReactNode;
  title?: string;
  message?: string;
}) {
  const { isAuthenticated, isLoading } = useAuthContext();
  const { theme, mounted } = useTheme();
  const pathname = usePathname();
  const light = theme === 'light';

  // Avoid hydration mismatch + auth flash
  if (!mounted || isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${light ? 'bg-white' : 'bg-black'}`}>
        <Loader2 className={`h-8 w-8 animate-spin ${light ? 'text-cyan-600' : 'text-cyan-400'}`} />
      </div>
    );
  }

  if (isAuthenticated()) {
    return <>{children}</>;
  }

  // Preserve where the user was heading so login/register can bounce back later.
  const next = encodeURIComponent(pathname || '/');

  return (
    <div className={`min-h-screen flex flex-col ${light ? 'bg-white' : 'bg-black'}`}>
      <Navbar />
      <div className="relative flex-1 flex items-center justify-center overflow-hidden px-4">
        <div className="pointer-events-none absolute inset-0 ag-grid" />
        <div className="pointer-events-none absolute inset-0">
          <div className="ag-aurora left-1/2 top-1/3 h-[26rem] w-[26rem] -translate-x-1/2" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative ag-card rounded-3xl p-8 sm:p-10 max-w-md w-full text-center"
        >
          <div
            className={`mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${
              light ? 'bg-cyan-50 border border-cyan-100' : 'bg-cyan-500/10 border border-cyan-500/20'
            }`}
          >
            <Lock className={light ? 'h-6 w-6 text-cyan-600' : 'h-6 w-6 text-cyan-400'} />
          </div>

          <h1 className={`text-2xl font-bold ${light ? 'text-gray-900' : 'text-white'}`}>{title}</h1>
          <p className={`mt-3 text-sm leading-relaxed ${light ? 'text-gray-600' : 'text-gray-400'}`}>{message}</p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href={`/auth/register?next=${next}`}
              className="ag-btn-glow inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-shadow"
            >
              <UserPlus className="h-4 w-4" />
              Create an account
            </Link>
            <Link
              href={`/auth/login?next=${next}`}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-semibold border-2 transition-colors ${
                light
                  ? 'border-gray-200 text-gray-900 hover:border-cyan-400 hover:bg-cyan-50'
                  : 'border-white/15 text-white hover:border-cyan-400/50 hover:bg-white/5'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Log in
            </Link>
          </div>

          <Link
            href="/"
            className={`mt-6 inline-block text-sm ${light ? 'text-gray-500 hover:text-cyan-600' : 'text-gray-500 hover:text-cyan-400'}`}
          >
            ← Back to home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
