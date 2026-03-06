import { SupabaseClient } from '@supabase/supabase-js'

/**
 * Standardized check to determine if a user has staff/admin privileges.
 * This bypasses normal enrollment restrictions.
 */
export async function isUserStaff(
    userId: string,
    email: string | undefined,
    supabase: SupabaseClient
): Promise<boolean> {
    // 1. Hardcoded admin emails
    const ADMIN_EMAILS = ['sherilaimadeforall@gmail.com']
    if (email && ADMIN_EMAILS.includes(email)) {
        return true
    }

    // 2. Check roles via RPC
    try {
        const { data: roles, error } = await supabase.rpc('get_user_roles', {
            p_user_id: userId,
        })

        if (error) {
            console.error('[AuthUtils] Error fetching user roles:', error)
            return false
        }

        const roleNames = Array.isArray(roles)
            ? roles.map((r: { role_name: string }) => r.role_name)
            : []

        return roleNames.includes('admin') || roleNames.includes('teacher')
    } catch (err) {
        console.error('[AuthUtils] Unexpected error in isUserStaff:', err)
        return false
    }
}
