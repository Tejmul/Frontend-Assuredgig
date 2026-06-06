'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, LogIn, LogOut, User, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';

const publicNavItems = [
  {name: 'Home', path: '/'},
  { name: 'Gigs', path: '/gigs' },
  { name: 'Portfolios', path: '/portfolios' },
  { name: 'Contact', path: '/contact' },
];

const authenticatedNavItems = [
  {name: 'Home', path: '/'},
  { name: 'Gigs', path: '/gigs' },
  { name: 'Portfolios', path: '/portfolios' },
  { name: 'Contracts', path: '/contract' },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuthContext();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleThemeToggle = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  const handleLogout = useCallback(() => {
    logout();
    // Close mobile menu if open
    setIsMobileMenuOpen(false);
  }, [logout]);

  const navLinkClasses = useCallback((path: string) => {
    return cn(
      'px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 bg-transparent border-none shadow-none',
      theme === 'light'
      ? pathname === path
        ? 'text-cyan-700'
        : 'text-gray-700 hover:text-cyan-600'
      : pathname === path
        ? 'text-cyan-500'
        : 'text-gray-300 hover:text-cyan-400'
    );
  }, [theme, pathname]);

  const navItems = isAuthenticated() ? authenticatedNavItems : publicNavItems;

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300',
        theme === 'light'
          ? isScrolled
            ? 'bg-white/80 border-b border-cyan-100 backdrop-blur-lg shadow-sm'
            : 'bg-white'
          : isScrolled
            ? 'bg-black/80 backdrop-blur-lg border-b border-white/5'
            : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold transition-all duration-200 hover:opacity-80">
              <span className={`flex items-center gap-2 ${theme === 'light' ? 'text-cyan-600' : 'text-white'}`}>
              <Image
                src="/logo.webp"
                alt="AssuredGig"
                width={32}
                height={32}
                className={cn(
                  "h-8 w-auto",
                  theme === 'light' ? 'brightness-100' : 'brightness-200'
                )}
              />
              AssuredGig
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <NavigationMenu>
              <NavigationMenuList className="flex space-x-4">
                {navItems.map((item) => (
                  <NavigationMenuItem key={item.path}>
                    <NavigationMenuLink asChild>
                      <Link href={item.path} className={navLinkClasses(item.path)}>
                        {item.name}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-2">
              {isAuthenticated() ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "transition-all duration-200",
                        theme === 'light' 
                          ? 'text-cyan-500 hover:text-cyan-700 hover:bg-cyan-50' 
                          : 'text-gray-300 hover:text-white hover:bg-white/5'
                      )}
                    >
                      <User className="w-4 h-4 mr-2" />
                      {user?.user_name || 'Profile'}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    className="z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg"
                    sideOffset={8}
                  >
                    <DropdownMenuItem asChild className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <Link href="/profile" className="flex items-center">
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className={cn(
                      "inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200",
                      theme === 'light' 
                        ? 'text-cyan-700 hover:text-cyan-800 hover:bg-cyan-50' 
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    )}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Login
                  </Link>
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md bg-cyan-700 hover:bg-cyan-800 text-white transition-all duration-200"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Theme Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleThemeToggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className={cn(
                "transition-all duration-200 rounded-full",
                theme === 'light' 
                  ? 'text-cyan-700 hover:text-cyan-800 hover:bg-cyan-50' 
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              )}
            >
              <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="p-1"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </motion.div>
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Theme Toggle Button for Mobile */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleThemeToggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className={cn(
                "transition-all duration-200 rounded-full",
                theme === 'light' 
                  ? 'text-cyan-700 hover:text-cyan-800 hover:bg-cyan-50' 
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              )}
            >
              <motion.div
                initial={false}
                animate={{ rotate: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="p-1"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </motion.div>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              className={cn(
                "transition-all duration-200 rounded-full",
                theme === 'light' 
                  ? 'text-cyan-500 hover:text-cyan-700 hover:bg-cyan-50' 
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              )}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "md:hidden",
              theme === 'light' 
                ? 'bg-white border-t border-cyan-100' 
                : 'bg-black/95 border-t border-white/5'
            )}
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    'block px-3 py-2 rounded-md text-base font-medium transition-all duration-200',
                    theme === 'light'
                      ? pathname === item.path
                        ? 'text-cyan-600 bg-cyan-50'
                        : 'text-gray-700 hover:text-cyan-500 hover:bg-cyan-50/50'
                      : pathname === item.path
                        ? 'text-white bg-white/10'
                        : 'text-gray-300 hover:text-cyan-400 hover:bg-white/5'
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              
              {/* Mobile Auth Buttons */}
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                {isAuthenticated() ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "transition-all duration-200",
                          theme === 'light'
                            ? 'text-cyan-500 hover:text-cyan-700 hover:bg-cyan-50' 
                            : 'text-gray-300 hover:text-white hover:bg-white/5'
                        )}
                      >
                        <User className="w-4 h-4 mr-2" />
                        {user?.user_name || 'Profile'}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="end" 
                      className="z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg"
                      sideOffset={8}
                    >
                      <DropdownMenuItem asChild className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Link href="/profile" className="flex items-center">
                          <User className="w-4 h-4 mr-2" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <LogOut className="w-4 h-4 inline mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className={cn(
                        'block px-3 py-2 rounded-md text-base font-medium transition-all duration-200',
                        theme === 'light'
                          ? 'text-cyan-600 hover:bg-cyan-50'
                          : 'text-cyan-400 hover:bg-white/5'
                      )}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <LogIn className="w-4 h-4 inline mr-2" />
                      Login
                    </Link>
                    <Link
                      href="/auth/register"
                      className={cn(
                        'block px-3 py-2 rounded-md text-base font-medium transition-all duration-200',
                        theme === 'light'
                          ? 'text-cyan-600 hover:bg-cyan-50'
                          : 'text-cyan-400 hover:bg-white/5'
                      )}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}