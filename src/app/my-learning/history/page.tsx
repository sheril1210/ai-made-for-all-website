import { redirect } from 'next/navigation';
import { createServerComponentClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';
import LearningHistoryTimeline from '@/components/dashboard/LearningHistoryTimeline';

export default async function HistoryPage() {
    const supabase = createServerComponentClient(cookies());
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
        redirect('/login');
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <LearningHistoryTimeline />
        </div>
    );
}
