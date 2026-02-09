import { createSessionClient, createAdminClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/layout/Navbar'
import { ServerActionTester } from './ServerActionTester'

export const dynamic = 'force-dynamic'

export default async function DebugGradingPage() {
    const supabaseIndex = createSessionClient()
    // Admin client created lazily below to avoid immediate crash


    const { data: { user } } = await supabaseIndex.auth.getUser()

    // 1. Get User Roles
    let roles: string[] = []
    if (user) {
        const { data: roleData } = await supabaseIndex
            .from('profile_roles')
            .select('roles(name)')
            .eq('user_id', user.id)
            .is('deleted_at', null)

        roles = roleData?.map((r: any) => r.roles?.name) || []
    }

    // 2. Count Attempts (Visible to User)
    const { count: visibleCount, error: visibleError } = await supabaseIndex
        .from('student_assessment_attempts')
        .select('*', { count: 'exact', head: true })
        .in('status', ['submitted', 'graded'])
        .is('deleted_at', null)

    // 3. Count Attempts (Total in DB - using Admin)
    let totalCount: number | null = null
    let totalError: any = null
    let serviceKeyMissing = false

    try {
        const supabaseAdmin = createAdminClient() // Bypasses RLS
        const { count, error } = await supabaseAdmin
            .from('student_assessment_attempts')
            .select('*', { count: 'exact', head: true })
            .in('status', ['submitted', 'graded'])
            .is('deleted_at', null)

        totalCount = count
        totalError = error
    } catch (err) {
        console.error("Admin client failed:", err)
        serviceKeyMissing = true
    }

    // 4. Check a sample visible attempt with joins
    const { data: sampleData, error: sampleError } = await supabaseIndex
        .from('student_assessment_attempts')
        .select(`
            id, 
            user_id,
            status,
            profiles!student_assessment_attempts_user_id_fkey(full_name, email),
            assessments!student_assessment_attempts_assessment_id_fkey(title)
        `)
        .in('status', ['submitted', 'graded'])
        .limit(1)

    // 5. Test Profile Access explicitly
    let profileTest: any = null
    if (sampleData && sampleData[0]?.user_id) {
        profileTest = await supabaseIndex
            .from('profiles')
            .select('*')
            .eq('id', sampleData[0].user_id)
            .single()
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto p-8">
                <h1 className="text-2xl font-bold mb-4">Debug Grading Access</h1>

                <div className="bg-white p-6 rounded shadow space-y-4">
                    <section>
                        <h2 className="font-semibold text-lg">User Info</h2>
                        <pre className="bg-gray-100 p-2 rounded">
                            ID: {user?.id} <br />
                            Roles: {JSON.stringify(roles, null, 2)}
                        </pre>
                    </section>

                    <section>
                        <h2 className="font-semibold text-lg">Attempts Data</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-blue-50 rounded">
                                <h3 className="font-bold">Visible to YOU (RLS)</h3>
                                <p className="text-xl">{visibleCount !== null ? visibleCount : 'Error'}</p>
                                {visibleError && <p className="text-red-500 text-sm">{visibleError.message}</p>}
                            </div>
                            <div className="p-4 bg-yellow-50 rounded">
                                <h3 className="font-bold">Total in Database (Admin)</h3>
                                {serviceKeyMissing ? (
                                    <p className="text-orange-600 text-sm">Service Key Missing - Cannot verify total.</p>
                                ) : (
                                    <>
                                        <p className="text-xl">{totalCount !== null ? totalCount : 'Error'}</p>
                                        {totalCount === 0 && <p className="text-gray-500 text-sm">No submitted/graded attempts exist in DB.</p>}
                                    </>
                                )}
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="font-semibold text-lg">Sample Data Check</h2>
                        {sampleData && sampleData.length > 0 ? (
                            <div className="space-y-2">
                                <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto">
                                    {JSON.stringify(sampleData[0], null, 2)}
                                </pre>
                                <div className="p-2 bg-purple-50 rounded border border-purple-200">
                                    <strong>Profile Direct Fetch Check:</strong>
                                    <pre className="text-xs mt-1">
                                        {profileTest ? JSON.stringify(profileTest, null, 2) : 'Not tested'}
                                    </pre>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">No attempts visible to sample.</p>
                        )}
                        {sampleError && <p className="text-red-500">{sampleError.message}</p>}
                    </section>

                    <section>
                        <h2 className="font-semibold text-lg">Server Action Test</h2>
                        <ServerActionTester teacherId={user?.id || ''} />
                    </section>

                    <section>
                        <h2 className="font-semibold text-lg">Diagnosis</h2>
                        <ul className="list-disc list-inside">
                            {user && roles.length === 0 && <li className="text-red-600">User has NO roles. This is why you see nothing.</li>}
                            {totalCount === 0 && <li className="text-orange-600">Database is empty. Please submit an assessment as a student first.</li>}
                            {totalCount !== null && totalCount > 0 && visibleCount === 0 && <li className="text-red-600">RLS Issue: Data exists but you cannot see it.</li>}
                            {visibleCount !== null && visibleCount > 0 && <li className="text-green-600">Data is visible. Loop might be filtering it out in code.</li>}
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    )
}
