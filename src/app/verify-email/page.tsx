'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function VerifyEmailPage() {
  const router = useRouter()

  useEffect(() => {
    const handleRedirect = async () => {
      // 1. Get session
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.user) {
        return
      }

      const userId = session.user.id

      // 2. Get user role
      const { data: roleData, error } = await supabase
        .from('profile_roles')
        .select('role_id')
        .eq('user_id', userId)
        .single()

      if (error || !roleData) {
        console.error('Role fetch error:', error)
        return
      }

      const roleId = roleData.role_id

      // 3. Redirect based on role
      if (roleId === '10cdcae1-2cd4-4884-9fb7-fe651db316b8') {
        // student
        router.replace('/onboarding/age-verification')
      } else if (roleId === '6bd51a99-094b-4050-a779-806c87fce183') {
        router.replace('/dashboard/teacher')
      } else if (roleId === '72e65bda-c9b4-4af6-9939-d0e6915a3e37') {
        router.replace('/dashboard/parent')
      } else if (roleId === '0b1bcc8d-070e-4d30-8f32-f1130cb7ed68') {
        router.replace('/dashboard/professional')
      }
    }

    handleRedirect()
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-bold">Verifying your email…</h1>
        <p className="text-gray-600">
          Please wait while we complete your setup.
        </p>
      </div>
    </div>
  )
}
