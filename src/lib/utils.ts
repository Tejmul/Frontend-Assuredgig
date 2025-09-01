import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Utility function to parse field-specific errors from API responses
export function parseFieldErrors(error: any): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  
  if (error?.response?.data?.details) {
    const details = error.response.data.details;
    
    if (typeof details === 'object') {
      Object.keys(details).forEach(key => {
        if (Array.isArray(details[key])) {
          fieldErrors[key] = details[key][0];
        } else if (typeof details[key] === 'string') {
          fieldErrors[key] = details[key];
        } else if (typeof details[key] === 'object') {
          // Handle nested objects (like profile.bio, profile.hourly_rate)
          Object.keys(details[key]).forEach(nestedKey => {
            const fieldKey = `${key}.${nestedKey}`;
            if (Array.isArray(details[key][nestedKey])) {
              fieldErrors[fieldKey] = details[key][nestedKey][0];
            } else {
              fieldErrors[fieldKey] = details[key][nestedKey];
            }
          });
        }
      });
    } else if (typeof details === 'string') {
      fieldErrors.general = details;
    }
  } else if (error?.response?.data?.error) {
    fieldErrors.general = error.response.data.error;
  } else if (error?.message) {
    fieldErrors.general = error.message;
  } else {
    fieldErrors.general = 'An unexpected error occurred';
  }
  
  return fieldErrors;
}
