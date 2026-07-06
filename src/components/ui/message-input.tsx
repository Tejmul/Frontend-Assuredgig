'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Paperclip, Smile } from 'lucide-react';

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  isDarkTheme?: boolean;
}

export default function MessageInput({
  value,
  onChange,
  onSend,
  placeholder = "Type a message...",
  disabled = false,
  className = "",
  isDarkTheme = false
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Auto-resize textarea
  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = 120; // Max height in pixels
      const minHeight = 44; // Min height in pixels
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) {
        onSend();
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`flex items-end space-x-3 ${className}`}>
      <Button
        variant="ghost"
        size="sm"
        className={`p-2 ${isDarkTheme ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
      >
        <Paperclip className="w-5 h-5" />
      </Button>
      
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyPress={handleKeyPress}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={`resize-none w-full rounded-2xl px-4 py-3 pr-12 text-sm leading-5 ${
            isDarkTheme 
              ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400' 
              : 'bg-gray-100 border-gray-200 text-black placeholder:text-gray-500'
          } focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all duration-200 ${
            isFocused ? 'ring-2 ring-cyan-500' : ''
          }`}
          style={{ 
            minHeight: '44px',
            maxHeight: '120px',
            overflowY: 'auto'
          }}
          rows={1}
        />
        <Button
          variant="ghost"
          size="sm"
          className={`absolute right-2 bottom-2 p-1 ${isDarkTheme ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
        >
          <Smile className="w-5 h-5" />
        </Button>
      </div>
      
      <Button
        onClick={onSend}
        disabled={!value.trim() || disabled}
        className={`p-3 rounded-full transition-all duration-200 ${
          value.trim() && !disabled
            ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 transform hover:scale-105'
            : isDarkTheme ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-400'
        }`}
      >
        <Send className="w-5 h-5" />
      </Button>
    </div>
  );
} 