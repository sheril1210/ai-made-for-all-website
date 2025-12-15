'use client'

/**
 * User Profile Management Page (Story 2.8)
 *
 * This page allows users to:
 * - View their profile information
 * - Update full name and avatar
 * - Deactivate account (soft delete)
 * - View read-only fields (email, role, account status)
 * - Students can see date of birth and age group
 *
 * Security:
 * - RLS policies enforce: users can only update their own profile
 * - Email is read-only (must change through auth settings)
 * - Role is read-only (managed by admins)
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { profileUpdateSchema, ProfileUpdateData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ProfileData {
  id: string
  full_name: string
  email: string
  avatar_url: string | null
  created_at: string
  deleted_at: string | null
}

interface Role {
  role_name: string
}

interface StudentData {
  date_of_birth: string
  age_group: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [studentData, setStudentData] = useState<StudentData | null>(null)
  const [fullName, setFullName] = useState('')
  const [errors, setErrors] = useState<string>('')
  const [generalError, setGeneralError] = useState<string>('')
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError || !profileData) {
        console.error('Profile loading error:', profileError)
        setGeneralError('Failed to load profile')
        return
      }

      setProfile(profileData)
      setFullName(profileData.full_name)

      // Fetch roles (join with roles table to get role name)
      const { data: rolesData, error: rolesError } = await supabase
        .from('profile_roles')
        .select(`
          roles (
            name
          )
        `)
        .eq('user_id', user.id)
        .is('deleted_at', null)

      if (rolesError) {
        console.error('Roles loading error:', rolesError)
      }

      if (rolesData) {
        // Transform the nested structure to match the expected format
        const transformedRoles = rolesData.map((item: any) => ({
          role_name: item.roles?.name
        })).filter((r: any) => r.role_name) // Filter out any null/undefined roles
        setRoles(transformedRoles)

        // If student, fetch student data
        if (transformedRoles.some((r: any) => r.role_name === 'student')) {
          const { data: studentInfo } = await supabase
            .from('students')
            .select('date_of_birth, age_group')
            .eq('id', user.id)
            .is('deleted_at', null)
            .single()

          if (studentInfo) {
            setStudentData(studentInfo)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      console.error('Error details:', {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        error
      })
      setGeneralError('An error occurred while loading your profile')
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors('')
    setGeneralError('')
    setSuccessMessage('')
    setIsLoading(true)

    try {
      if (!profile) {
        setGeneralError('Profile not loaded')
        setIsLoading(false)
        return
      }

      // Validate full name
      const validatedData = profileUpdateSchema.parse({ fullName })

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: validatedData.fullName,
        })
        .eq('id', profile.id)

      if (updateError) {
        setGeneralError('Failed to update profile')
        console.error('Update error:', updateError)
        setIsLoading(false)
        return
      }

      setSuccessMessage('Profile updated successfully')
      setProfile({ ...profile, full_name: validatedData.fullName })
      setIsLoading(false)
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as any
        if (zodError.errors && zodError.errors.length > 0) {
          setErrors(zodError.errors[0].message)
        }
      } else {
        setGeneralError('An unexpected error occurred')
        console.error('Update profile error:', error)
      }
      setIsLoading(false)
    }
  }

  const handleDeactivateAccount = async () => {
    if (!profile) return

    try {
      // Soft delete profile
      const { error } = await supabase
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', profile.id)

      if (error) {
        setGeneralError('Failed to deactivate account')
        return
      }

      // Sign out
      await supabase.auth.signOut()

      // Redirect to login
      router.push('/login')
    } catch (error) {
      console.error('Deactivate error:', error)
      setGeneralError('An error occurred while deactivating your account')
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account information and settings</p>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-4 p-3 text-sm text-green-600 bg-green-50 border border-green-200 rounded-md">
            {successMessage}
          </div>
        )}
        {generalError && (
          <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {generalError}
          </div>
        )}

        {/* Profile Information Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    if (errors) setErrors('')
                  }}
                  aria-invalid={!!errors}
                  aria-describedby={errors ? 'fullName-error' : undefined}
                />
                {errors && (
                  <p id="fullName-error" className="text-sm text-red-600">
                    {errors}
                  </p>
                )}
              </div>

              {/* Email (Read-Only) */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={profile.email} disabled className="bg-gray-100" />
                <p className="text-xs text-gray-500">Email cannot be changed</p>
              </div>

              {/* Role (Read-Only) */}
              <div className="space-y-2">
                <Label>Role</Label>
                <div className="flex gap-2">
                  {roles.map((role) => (
                    <span
                      key={role.role_name}
                      className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm capitalize"
                    >
                      {role.role_name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Student-Specific Information */}
              {studentData && (
                <>
                  <hr className="my-6" />
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">Student Information</h3>

                    {/* Date of Birth (Read-Only) */}
                    <div className="space-y-2">
                      <Label>Date of Birth</Label>
                      <Input
                        type="text"
                        value={new Date(studentData.date_of_birth).toLocaleDateString()}
                        disabled
                        className="bg-gray-100"
                      />
                      <p className="text-xs text-gray-500">Date of birth cannot be changed</p>
                    </div>

                    {/* Age Group (Read-Only) */}
                    <div className="space-y-2">
                      <Label>Age Group</Label>
                      <Input
                        type="text"
                        value={`${studentData.age_group} years`}
                        disabled
                        className="bg-gray-100"
                      />
                    </div>
                  </div>
                </>
              )}

              <hr className="my-6" />

              {/* Account Information */}
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900">Account Information</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <span className="font-medium">Member Since:</span>{' '}
                    {new Date(profile.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p>
                    <span className="font-medium">Account Status:</span>{' '}
                    <span className="text-green-600 font-medium">Active</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setFullName(profile.full_name)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Deactivate Account</h3>
              <p className="text-sm text-gray-600 mb-4">
                Deactivating your account will preserve your data but prevent you from accessing the platform. You can
                contact support to reactivate.
              </p>
              <Button variant="destructive" onClick={() => setShowDeactivateModal(true)}>
                Deactivate Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Deactivate Confirmation Modal */}
        {showDeactivateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="text-red-600">Deactivate Your Account?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">Are you sure you want to deactivate your account?</p>
                <div className="text-sm text-gray-600 space-y-2">
                  <p className="font-medium">What happens when you deactivate:</p>
                  <ul className="ml-4 list-disc space-y-1">
                    <li>You'll be logged out immediately</li>
                    <li>You cannot log back in</li>
                    <li>Your data is preserved for compliance</li>
                    <li>Contact support to reactivate</li>
                  </ul>
                </div>
                <div className="flex gap-3">
                  <Button variant="destructive" onClick={handleDeactivateAccount}>
                    Yes, Deactivate
                  </Button>
                  <Button variant="outline" onClick={() => setShowDeactivateModal(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
