'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Mail, CheckCircle } from 'lucide-react';

/**
 * Story 2.4: Parental Consent Request Form
 * Student-facing page where they enter parent email to request consent
 */
export default function ParentalConsentPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [parentEmail, setParentEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [studentName, setStudentName] = useState('');

  useEffect(() => {
    checkUserStatus();
  }, []);

  async function checkUserStatus() {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, account_status')
        .eq('id', session.user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        setError('Failed to load profile');
        setLoading(false);
        return;
      }

      setStudentName(profile.full_name);

      // Check if user needs parental consent
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('age_group')
        .eq('id', session.user.id)
        .single();

      if (studentError || !student) {
        // Not a student or error - shouldn't be on this page
        router.push('/');
        return;
      }

      if (student.age_group !== '10-13') {
        // Doesn't need parental consent
        router.push('/');
        return;
      }

      // Check if consent already granted
      if (profile.account_status === 'active') {
        router.push('/');
        return;
      }

      setLoading(false);
    } catch (err) {
      console.error('Error checking user status:', err);
      setError('Failed to load page');
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setError('Please log in again');
        setSubmitting(false);
        return;
      }

      const response = await fetch('/api/parental-consent/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: session.user.id,
          parentEmail: parentEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send consent request');
      }

      setSuccess(true);
    } catch (err: any) {
      console.error('Error requesting consent:', err);
      setError(err.message || 'Failed to send consent request');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Consent Request Sent!
            </h1>
            <p className="text-gray-600 mb-6">
              We've sent an email to <strong>{parentEmail}</strong> with instructions to provide consent.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h2 className="font-semibold text-blue-900 mb-2">What happens next?</h2>
              <ol className="text-left text-blue-800 space-y-2 text-sm">
                <li>1. Your parent will receive an email</li>
                <li>2. They review and sign the consent form</li>
                <li>3. You'll get an email when approved</li>
                <li>4. You can start learning!</li>
              </ol>
            </div>
            <p className="text-sm text-gray-500">
              You can close this window. We'll email you when your account is ready.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Parental Consent Required
          </h1>
          <p className="text-gray-600">
            Hi {studentName}!
          </p>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-900 text-sm">
            Because you're under 13, we need your parent's permission to continue.
            This helps keep you safe online.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="parentEmail" className="text-gray-900">
              Parent's Email Address *
            </Label>
            <Input
              id="parentEmail"
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="parent@example.com"
              required
              disabled={submitting}
              className="mt-1"
            />
            <p className="text-sm text-gray-500 mt-1">
              We'll send your parent a consent form. They need to approve before you can use the platform.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h2 className="font-semibold text-blue-900 mb-2">What happens next:</h2>
            <ol className="text-blue-800 space-y-2 text-sm">
              <li>1. We'll email your parent</li>
              <li>2. They review and sign the form</li>
              <li>3. You'll get an email when approved</li>
              <li>4. You can start learning!</li>
            </ol>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || !parentEmail}
          >
            {submitting ? (
              <>
                <Mail className="w-4 h-4 mr-2 animate-pulse" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Send Consent Request
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
