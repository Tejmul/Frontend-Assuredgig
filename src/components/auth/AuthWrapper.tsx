'use client';

import { cn } from '@/lib/utils';
import { useTheme } from '@/context/ThemeContext';
import React from 'react';

export default function AuthWrapper({
  children
}: {
  children: React.ReactNode
}) {
  const { theme, mounted } = useTheme();
  
  // Handle initial server render
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "min-h-screen flex items-center justify-center p-4",
        {
          "bg-black": theme === "dark",
          "bg-gray-50": theme === "light"
        }
      )}
    >
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
