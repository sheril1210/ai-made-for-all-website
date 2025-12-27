'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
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
import { Shield, Calendar, ArrowRight, Loader2, Info } from 'lucide-react'

export default function AgeVerificationPage() {
  const router = useRouter()
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')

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

  const calculateAge = (birthDate: Date) => {
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const calculateAgeGroup = (age: number) => {
    if (age <= 13) return '10-13'
    if (age <= 17) return '14-17'
    return '18-22'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      if (!userId) throw new Error('No user found. Please log in again.')
      if (!day || !month || !year) {
        setError('Please enter your full date of birth.')
        setIsLoading(false)
        return
      }

      const mm = month.padStart(2, '0')
      const dd = day.padStart(2, '0')
      const dateString = `${year}-${mm}-${dd}`
      const birthDate = new Date(`${year}-${mm}-${dd}`)

      if (isNaN(birthDate.getTime())) {
        setError('Please enter a valid date.')
        setIsLoading(false)
        return
      }

      const currentYear = new Date().getFullYear()
      if (parseInt(year) < 1920 || parseInt(year) > currentYear) {
        setError('Please enter a valid year.')
        setIsLoading(false)
        return
      }

      const age = calculateAge(birthDate)

      if (age < 10) {
        setError('You must be at least 10 years old to join.')
        setIsLoading(false)
        return
      }
      if (age > 22) {
        setError('This platform is specifically designed for students up to 22 years old.')
        setIsLoading(false)
        return
      }

      const ageGroup = calculateAgeGroup(age)

      // Save student details
      const { error: studentError } = await supabase.from('students').upsert({
        id: userId,
        date_of_birth: dateString,
        age_group: ageGroup,
        updated_at: new Date().toISOString(),
      })

      if (studentError) throw studentError

      let status = 'active'
      let redirectPath = '/dashboard/student'

      // COPPA Compliance: Under 13 requires parental consent
      if (age < 13) {
        status = 'pending_parental_consent'
        redirectPath = '/onboarding/parental-consent'
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          account_status: status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)

      if (profileError) throw profileError

      router.push(redirectPath)
    } catch (err: any) {
      console.error('Age verification error:', err)
      setError(err.message || 'Failed to verify age. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.05),transparent_50%),radial-gradient(circle_at_70%_70%,rgba(99,102,241,0.05),transparent_50%)]" />

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-neutral-900">One Last Step</h1>
          <p className="text-neutral-500 mt-2">We need to verify your age to personalize your learning journey.</p>
        </div>

        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-xl">Date of Birth</CardTitle>
            <CardDescription>
              This information helps us stay COPPA compliant and show age-appropriate content.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="month" className="text-xs font-bold uppercase tracking-wider text-neutral-400">Month</Label>
                  <Input
                    id="month"
                    type="number"
                    placeholder="MM"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    min={1}
                    max={12}
                    className="text-center bg-neutral-50 border-neutral-200 rounded-xl py-6"
                    aria-label="Birth month"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="day" className="text-xs font-bold uppercase tracking-wider text-neutral-400">Day</Label>
                  <Input
                    id="day"
                    type="number"
                    placeholder="DD"
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    min={1}
                    max={31}
                    className="text-center bg-neutral-50 border-neutral-200 rounded-xl py-6"
                    aria-label="Birth day"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year" className="text-xs font-bold uppercase tracking-wider text-neutral-400">Year</Label>
                  <Input
                    id="year"
                    type="number"
                    placeholder="YYYY"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    min={1920}
                    max={new Date().getFullYear()}
                    className="text-center bg-neutral-50 border-neutral-200 rounded-xl py-6"
                    aria-label="Birth year"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl animate-in fade-in slide-in-from-top-1">
                  {error}
                </div>
              )}

              <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl flex gap-3 items-start">
                <Info className="w-5 h-5 text-indigo-500 mt-0.5" />
                <p className="text-xs text-indigo-700 leading-relaxed">
                  <strong>Why do we ask this?</strong> For students under 13, we require parental permission to ensure a safe learning environment as required by digital safety laws.
                </p>
              </div>

              <Button type="submit" className="w-full py-6 text-base font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98]" disabled={isLoading}>
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying...</>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </Button>

              <button
                type="button"
                onClick={() => {
                  supabase.auth.signOut().then(() => router.push('/login'))
                }}
                className="w-full text-center text-sm text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                Cancel and Log Out
              </button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 flex justify-center items-center gap-6 opacity-40 grayscale">
          <Shield className="w-6 h-6" />
          <span className="text-xs font-bold tracking-widest uppercase">Privacy First Platform</span>
        </div>
      </div>
    </div>
  )
}
