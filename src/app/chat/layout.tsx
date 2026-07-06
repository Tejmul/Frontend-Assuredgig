'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import RequireAuth from '@/components/auth/RequireAuth';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, mounted } = useTheme();

  // Don't render until mounted to avoid SSR issues
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    );
  }

  const isDarkTheme = theme === 'dark';

  return (
    <RequireAuth
      title="Sign in to start chatting"
      message="Log in or create an account to message clients and freelancers securely."
    >
      <div className={`min-h-screen ${isDarkTheme ? 'bg-black' : 'bg-gray-50'}`}>
        {children}
      </div>
    </RequireAuth>
  );
}
