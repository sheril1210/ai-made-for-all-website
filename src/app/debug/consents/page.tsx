import { createAdminClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getDeploymentUrl } from '@/lib/env';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function DebugConsentsPage() {
    const supabase = createAdminClient();

    // Fetch all pending consents simple query
    const { data: consents, error } = await supabase
        .from('parental_consents')
        .select('*')
        .is('consent_given_at', null)
        .order('created_at', { ascending: false });

    if (error) {
        return <div className="p-8 text-red-500">Error fetching consents: {error.message}</div>;
    }

    let appUrl = getDeploymentUrl();
    if (!process.env.NEXT_PUBLIC_SITE_URL || (process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') || process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1'))) {
      const host = headers().get('host');
      const protocol = host?.includes('localhost') || host?.includes('127.0.0.1') ? 'http' : 'https';
      appUrl = host ? `${protocol}://${host}` : appUrl;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <Card className="max-w-6xl mx-auto border-none shadow-xl rounded-2xl">
                <CardHeader className="bg-slate-900 text-white p-6 rounded-t-2xl">
                    <CardTitle>🧪 Debug: Pending Parental Consents (Simple)</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Parent Email</TableHead>
                                <TableHead>Token</TableHead>
                                <TableHead>Link</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {consents?.map((consent: any) => (
                                <TableRow key={consent.id}>
                                    <TableCell>{consent.parent_email}</TableCell>
                                    <TableCell className="font-mono">{consent.consent_token}</TableCell>
                                    <TableCell>
                                        <a href={`${appUrl}/parental-consent/verify?token=${consent.consent_token}`} target="_blank" className="text-blue-600 underline">
                                            Verify Link
                                        </a>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
