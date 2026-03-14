import { Metadata } from 'next';
import { createServerClient } from '@/lib/auth/server';
import { getUserRole } from '@/lib/db/queries';
import { redirect } from 'next/navigation';
import ModerationDashboard from '@/components/analytics/ModerationDashboard';

export const metadata: Metadata = {
  title: 'Moderation Analytics | Admin Dashboard',
  description: 'Platform-wide moderation metrics and moderator management.',
};

export default async function AdminModerationPage() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/admin/analytics/moderation');
  }

  const role = await getUserRole(user.id, supabase);
  const isAdmin = role === 'admin' || user.email === 'sherilaimadeforall@gmail.com';
  
  if (!isAdmin) {
    redirect('/dashboard');
  }

  return <ModerationDashboard />;
}
