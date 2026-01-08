import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function FreshTokenPage() {
    const supabase = createAdminClient();
    const { data: consents, error } = await supabase
        .from('parental_consents')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return <div>Error: {error.message}</div>;

    return (
        <pre>{JSON.stringify(consents, null, 2)}</pre>
    );
}
