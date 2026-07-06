import RequireAuth from '@/components/auth/RequireAuth';

export default function GigsLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth
      title="Sign in to browse gigs"
      message="Create a free account or log in to explore open gigs and start applying."
    >
      {children}
    </RequireAuth>
  );
}
