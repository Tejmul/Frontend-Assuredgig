'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText, DollarSign, Clock, CheckCircle, Briefcase, Send, ArrowRight,
  User, Plus, LayoutDashboard, Loader2, Sparkles, TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/layout/Navbar';
import { useTheme } from '@/context/ThemeContext';
import { useAuthContext } from '@/context/AuthContext';
import axiosInstance from '@/lib/axios';

interface Stats {
  total_contracts: number;
  active_contracts: number;
  total_earned: number;
  pending_approval: number;
}

const formatCurrency = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0);

const formatStatus = (s: string) =>
  (s || '').replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

const statusColor = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'completed': return 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400';
    case 'pending_client_approval':
    case 'pending_freelancer_approval': return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'disputed': return 'bg-red-500/10 text-red-600 dark:text-red-400';
    case 'draft': return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    default: return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
};

export default function DashboardPage() {
  const { theme, mounted } = useTheme();
  const { user } = useAuthContext();
  const router = useRouter();
  const light = theme === 'light';

  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [contracts, setContracts] = useState<any[]>([]);
  const [appliedCount, setAppliedCount] = useState<number | null>(null);
  const [postedCount, setPostedCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [p, s, c, applied, posted] = await Promise.allSettled([
        axiosInstance.get('/users/profile/'),
        axiosInstance.get('/contracts/stats/'),
        axiosInstance.get('/contracts/'),
        axiosInstance.get('/freelancer/applied-gigs/'),
        axiosInstance.get('/client/get-user-gigs/'),
      ]);
      if (cancelled) return;
      if (p.status === 'fulfilled') setProfile(p.value.data);
      if (s.status === 'fulfilled') setStats(s.value.data.stats ?? s.value.data);
      if (c.status === 'fulfilled') setContracts(c.value.data.contracts || []);
      if (applied.status === 'fulfilled') setAppliedCount((applied.value.data.applications || []).length);
      if (posted.status === 'fulfilled') setPostedCount((posted.value.data.gig || []).length);
      setLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  if (!mounted) return null;

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={`min-h-screen flex items-center justify-center ${light ? 'bg-white' : 'bg-black'}`}>
          <Loader2 className={`h-8 w-8 animate-spin ${light ? 'text-cyan-600' : 'text-cyan-400'}`} />
        </div>
      </>
    );
  }

  const displayName = profile?.user_name || user?.user_name || 'there';
  const skills: string[] = profile?.profile?.skills || [];

  const statTiles = [
    { label: 'Active Contracts', value: stats?.active_contracts ?? 0, icon: Briefcase, tint: 'text-cyan-500' },
    { label: 'Total Earned', value: formatCurrency(stats?.total_earned ?? 0), icon: DollarSign, tint: 'text-green-500' },
    { label: 'Pending Approval', value: stats?.pending_approval ?? 0, icon: Clock, tint: 'text-yellow-500' },
    { label: 'Total Contracts', value: stats?.total_contracts ?? 0, icon: FileText, tint: 'text-cyan-500' },
  ];

  const activity = [
    { label: 'Applications sent', value: appliedCount, href: '/dashboard/freelancer', icon: Send },
    { label: 'Gigs posted', value: postedCount, href: '/dashboard/client', icon: Briefcase },
  ];

  const quickLinks = [
    { label: 'Post a gig', href: '/gigs/new', icon: Plus },
    { label: 'Browse gigs', href: '/gigs', icon: Sparkles },
    { label: 'My contracts', href: '/contract', icon: FileText },
    { label: 'Edit profile', href: '/profile', icon: User },
  ];

  return (
    <>
      <Navbar />
      <div className={`min-h-screen w-full pt-20 ${light ? 'bg-white' : 'bg-black'}`}>
        {/* Header */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 ag-grid" />
          <div className="pointer-events-none absolute inset-0">
            <div className="ag-aurora left-[-10%] top-[-6rem] h-[24rem] w-[24rem]" />
          </div>
          <div className="relative max-w-7xl mx-auto px-6 py-10">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <span className="ag-pill"><LayoutDashboard className="h-3.5 w-3.5" /> Overview</span>
              <h1 className={`mt-4 text-3xl sm:text-4xl font-bold ${light ? 'text-gray-900' : 'text-white'}`}>
                Welcome back, <span className="ag-gradient-text">{displayName}</span>
              </h1>
              <p className={`mt-2 ${light ? 'text-gray-600' : 'text-gray-400'}`}>
                Here&apos;s a live snapshot of your work on AssuredGig.
              </p>
            </motion.div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6 pb-16">
          {/* Stat tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statTiles.map((t, i) => (
              <motion.div
                key={t.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="ag-card rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${light ? 'text-gray-500' : 'text-gray-400'}`}>{t.label}</span>
                  <t.icon className={`h-5 w-5 ${t.tint}`} />
                </div>
                <div className={`mt-3 text-2xl font-bold ${light ? 'text-gray-900' : 'text-white'}`}>{t.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 grid lg:grid-cols-3 gap-6">
            {/* Recent contracts */}
            <div className="lg:col-span-2 ag-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className={`text-lg font-semibold ${light ? 'text-gray-900' : 'text-white'}`}>Recent contracts</h2>
                <Link href="/contract" className={`text-sm inline-flex items-center gap-1 ${light ? 'text-cyan-600 hover:text-cyan-700' : 'text-cyan-400 hover:text-cyan-300'}`}>
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {contracts.length === 0 ? (
                <div className={`text-center py-12 ${light ? 'text-gray-500' : 'text-gray-400'}`}>
                  <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  <p className="mb-4">No contracts yet.</p>
                  <Button onClick={() => router.push('/gigs')} className="bg-gradient-to-r from-cyan-400 to-cyan-500 text-white hover:from-cyan-500 hover:to-cyan-600">
                    Find work
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {contracts.slice(0, 5).map((c) => (
                    <Link
                      key={c.uuid}
                      href={`/contract/${c.uuid}`}
                      className={`flex items-center justify-between gap-4 rounded-xl p-4 border transition-colors ${
                        light ? 'border-gray-100 hover:border-cyan-200 hover:bg-cyan-50/40' : 'border-white/5 hover:border-cyan-400/30 hover:bg-white/5'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className={`font-medium truncate ${light ? 'text-gray-900' : 'text-white'}`}>{c.title || 'Untitled contract'}</p>
                        <p className={`text-xs mt-0.5 ${light ? 'text-gray-500' : 'text-gray-400'}`}>
                          {c.total_amount != null ? formatCurrency(c.total_amount, c.currency) : ''}
                          {c.delivery_date ? ` · due ${new Date(c.delivery_date).toLocaleDateString()}` : ''}
                        </p>
                      </div>
                      <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${statusColor(c.status)}`}>
                        {formatStatus(c.status)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Side column */}
            <div className="space-y-6">
              {/* Profile */}
              <div className="ag-card rounded-2xl p-6">
                <div className="flex items-center gap-3">
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold ${light ? 'bg-cyan-50 text-cyan-600' : 'bg-cyan-500/10 text-cyan-400'}`}>
                    {displayName?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-semibold truncate ${light ? 'text-gray-900' : 'text-white'}`}>{displayName}</p>
                    <p className={`text-xs truncate ${light ? 'text-gray-500' : 'text-gray-400'}`}>{profile?.email || user?.email}</p>
                  </div>
                </div>
                {profile?.profile?.hourly_rate ? (
                  <div className={`mt-4 inline-flex items-center gap-1 text-sm font-medium ${light ? 'text-cyan-600' : 'text-cyan-400'}`}>
                    <TrendingUp className="h-4 w-4" /> ${profile.profile.hourly_rate}/hr
                  </div>
                ) : null}
                {skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {skills.slice(0, 6).map((s, i) => (
                      <span key={i} className={`text-xs px-2 py-1 rounded-full ${light ? 'bg-cyan-50 text-cyan-700' : 'bg-cyan-500/10 text-cyan-300'}`}>{s}</span>
                    ))}
                  </div>
                )}
                <Link href="/profile" className={`mt-5 inline-flex items-center gap-1 text-sm ${light ? 'text-gray-600 hover:text-cyan-600' : 'text-gray-400 hover:text-cyan-400'}`}>
                  Edit profile <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Activity */}
              <div className="ag-card rounded-2xl p-6">
                <h3 className={`text-sm font-semibold mb-4 ${light ? 'text-gray-900' : 'text-white'}`}>Your activity</h3>
                <div className="space-y-3">
                  {activity.map((a) => (
                    <Link key={a.label} href={a.href} className="flex items-center justify-between group">
                      <span className={`inline-flex items-center gap-2 text-sm ${light ? 'text-gray-600' : 'text-gray-400'}`}>
                        <a.icon className="h-4 w-4" /> {a.label}
                      </span>
                      <span className={`font-semibold ${light ? 'text-gray-900' : 'text-white'}`}>
                        {a.value ?? '—'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map((q) => (
              <Link
                key={q.label}
                href={q.href}
                className="ag-card rounded-2xl p-5 flex items-center gap-3 group"
              >
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${light ? 'bg-cyan-50 text-cyan-600' : 'bg-cyan-500/10 text-cyan-400'}`}>
                  <q.icon className="h-5 w-5" />
                </div>
                <span className={`font-medium ${light ? 'text-gray-900' : 'text-white'}`}>{q.label}</span>
                <ArrowRight className={`h-4 w-4 ml-auto transition-transform group-hover:translate-x-1 ${light ? 'text-gray-400' : 'text-gray-500'}`} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
