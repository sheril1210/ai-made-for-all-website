'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { studentAgeVerificationSchema } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function AgeVerificationPage() {
  const router = useRouter()
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser()
      if (!data.user) {
        router.push('/login')
        return
      }
      setUserId(data.user.id)
    }
    init()
  }, [router])

  const calculateAgeGroup = (dob: string) => {
    const birth = new Date(dob)
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) {
      age--
    }

    if (age <= 13) return '10-13'
    if (age <= 17) return '14-17'
    return '18-22'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      if (!userId) throw new Error('No user')

      studentAgeVerificationSchema.parse({ dateOfBirth })

      const ageGroup = calculateAgeGroup(dateOfBirth)

      await supabase.from('students').insert({
        id: userId,
        date_of_birth: dateOfBirth,
        age_group: ageGroup,
      })

      let status = 'active'
      let redirect = '/dashboard/student'

      if (ageGroup === '10-13') {
        status = 'pending_parental_consent'
        redirect = '/onboarding/parental-consent'
      }

      await supabase
        .from('profiles')
        .update({ account_status: status })
        .eq('id', userId)

      router.push(redirect)
    } catch (err) {
      setError('Failed to verify age')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Age Verification</CardTitle>
          <CardDescription>Enter your date of birth</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-red-600 text-sm">{error}</p>}

            <div>
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? 'Verifying...' : 'Continue'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
