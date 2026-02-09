import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export default async function DebugAuthPage() {
    const cookieStore = cookies();
    const cookieList = cookieStore.getAll();

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    const { data: { user }, error } = await supabase.auth.getUser();

    return (
        <div className="p-8 font-mono text-sm">
            <h1 className="text-2xl font-bold mb-4">Auth Debugger</h1>

            <div className="mb-8 p-4 border rounded bg-slate-50">
                <h2 className="font-bold mb-2">1. Server-Side Supabase (getUser)</h2>
                <div className="mb-2">
                    <strong>User ID:</strong> {user?.id || 'None'}
                </div>
                <div className="mb-2">
                    <strong>Email:</strong> {user?.email || 'None'}
                </div>
                {error && (
                    <div className="text-red-500">
                        <strong>Error:</strong> {error.message}
                    </div>
                )}
            </div>

            <div className="mb-8 p-4 border rounded bg-slate-50">
                <h2 className="font-bold mb-2">2. Cookies Received by Server</h2>
                {cookieList.length === 0 ? (
                    <p className="text-red-500">No cookies received!</p>
                ) : (
                    <ul className="list-disc pl-5">
                        {cookieList.map((c) => (
                            <li key={c.name} className="mb-1">
                                <strong>{c.name}:</strong>
                                <span className="break-all ml-2 text-gray-600">
                                    {c.value.substring(0, 20)}... ({c.value.length} chars)
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="mb-8 p-4 border rounded bg-slate-50">
                <h2 className="font-bold mb-2">3. Environment Variables</h2>
                <div>SUPABASE_URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing'}</div>
                <div>SUPABASE_ANON_KEY: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Missing'}</div>
            </div>

            {user && (
                <div className="mb-8 p-4 border rounded bg-slate-50">
                    <h2 className="font-bold mb-2">4. Profile Data (Middleware Check)</h2>
                    <ProfileDetails supabase={supabase} userId={user.id} />
                </div>
            )}
        </div>
    );
}

async function ProfileDetails({ supabase, userId }: { supabase: any, userId: string }) {
    const { data: profile, error } = await supabase
        .from('profiles')
        .select(`
            account_status,
            deleted_at,
            profile_roles!left(
                roles!left(name)
            )
        `)
        .eq('id', userId)
        .is('profile_roles.deleted_at', null)
        .single();

    if (error) {
        return (
            <div className="text-red-500">
                <strong>Error Fetching Profile:</strong> {error.message}
                <pre className="text-xs mt-2 bg-gray-100 p-2 rounded">{JSON.stringify(error, null, 2)}</pre>
            </div>
        );
    }

    if (!profile) {
        return <div className="text-red-500"><strong>Result:</strong> No profile found for this user!</div>;
    }

    const roles = profile.profile_roles?.map((pr: any) => pr.roles?.name).filter(Boolean) || [];

    return (
        <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2 max-w-md">
                <div className="font-semibold">Account Status:</div>
                <div>{profile.account_status || 'null'}</div>

                <div className="font-semibold">Deleted At:</div>
                <div className={profile.deleted_at ? "text-red-600 font-bold" : "text-green-600"}>
                    {profile.deleted_at ? profile.deleted_at : 'null (Active)'}
                </div>

                <div className="font-semibold">Roles:</div>
                <div>
                    {roles.length > 0 ? (
                        <div className="flex gap-1 flex-wrap">
                            {roles.map((r: string) => (
                                <span key={r} className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">
                                    {r}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <span className="text-orange-500">No roles assigned</span>
                    )}
                </div>
            </div>

            <div className="mt-4 pt-4 border-t">
                <h3 className="font-bold text-sm mb-2">Middleware Logic Check:</h3>
                <ul className="text-sm list-disc pl-5 space-y-1">
                    <li>
                        <strong>Is Soft Deleted?</strong> {profile.deleted_at ? 'YES (Access Denied)' : 'No (Pass)'}
                    </li>
                    <li>
                        <strong>Pending Parental Consent?</strong> {profile.account_status === 'pending_parental_consent' ? 'YES (Redirects to /consent-pending)' : 'No'}
                    </li>
                    <li>
                        <strong>Pending Age Verification?</strong> {profile.account_status === 'pending_age_verification' ? 'YES (Redirects to /onboarding/age-verification)' : 'No'}
                    </li>
                </ul>
            </div>
        </div>
    );
}
