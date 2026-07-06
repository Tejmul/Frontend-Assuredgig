import RequireAuth from '@/components/auth/RequireAuth';

export default function PortfoliosLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth
      title="Sign in to view portfolios"
      message="Create a free account or log in to discover verified freelancer portfolios."
    >
      {children}
    </RequireAuth>
  );
}
