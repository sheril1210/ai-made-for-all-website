'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

function ParentalConsentVerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [consentData, setConsentData] = useState<any>(null);
  const [parentName, setParentName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  useEffect(() => {
    if (token) {
      loadConsentDetails();
    } else {
      setError('Invalid consent link');
      setLoading(false);
    }
  }, [token]);

  async function loadConsentDetails() {
    try {
      const response = await fetch(`/api/parental-consent/verify?token=${token}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load consent details');
      }

      setConsentData(data);
      setLoading(false);
    } catch (err: any) {
      console.error('Error loading consent details:', err);
      setError(err.message || 'Failed to load consent details');
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/parental-consent/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          parentName,
          consent: consentChecked,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to grant consent');
      }

      setSuccess(true);
    } catch (err: any) {
      console.error('Error granting consent:', err);
      setError(err.message || 'Failed to grant consent');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading consent form...</p>
        </div>
      </div>
    );
  }

  if (error && !consentData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Invalid Consent Link
            </h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <p className="text-sm text-gray-500">
              Please contact support if you believe this is an error.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (consentData?.alreadyGranted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Consent Already Granted
            </h1>
            <p className="text-gray-600 mb-4">
              Consent has already been provided for this student.
            </p>
            <p className="text-sm text-gray-500">
              The student's account is active and ready to use.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (consentData?.expired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Consent Link Expired
            </h1>
            <p className="text-gray-600 mb-4">
              This consent link has expired. Please ask your child to request a new consent email.
            </p>
          </div>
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
              Consent Granted Successfully!
            </h1>
            <p className="text-gray-600 mb-4">
              Thank you for providing consent. {consentData?.studentName}'s account is now active.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 text-sm">
                {consentData?.studentName} has been notified by email and can now start learning!
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              AI Made For All
            </h1>
            <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
            <h2 className="text-xl font-semibold text-gray-800">
              Parental Consent Request
            </h2>
          </div>

          <p className="text-gray-700 mb-6">
            Your child <strong>{consentData?.studentName}</strong> wants to join AI Made For All to learn about AI.
          </p>

          {/* What We Collect */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-blue-900 mb-3">What We Collect</h3>
            <ul className="space-y-2 text-blue-800">
              <li>• Name and email</li>
              <li>• Age group (no exact birthdate stored)</li>
              <li>• Learning progress and achievements</li>
              <li>• Course enrollment and completion</li>
            </ul>
          </div>

          {/* How We Protect */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-green-900 mb-3">How We Protect Your Child</h3>
            <ul className="space-y-2 text-green-800">
              <li>• COPPA compliant (Children's Online Privacy Protection Act)</li>
              <li>• No third-party marketing or advertising</li>
              <li>• Minimal data collection - only what's needed for learning</li>
              <li>• You can review, modify, or delete data anytime</li>
              <li>• Secure, encrypted data storage</li>
            </ul>
          </div>

          {/* Consent Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="parentName" className="text-gray-900">
                Parent's Full Name *
              </Label>
              <Input
                id="parentName"
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="John Doe"
                required
                disabled={submitting}
                className="mt-1"
              />
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="consent"
                checked={consentChecked}
                onCheckedChange={(checked) => setConsentChecked(checked === true)}
                disabled={submitting}
                className="mt-1"
              />
              <Label
                htmlFor="consent"
                className="text-sm text-gray-700 cursor-pointer"
              >
                I consent to my child's account creation and data collection as described above.
                I understand that I can review, modify, or delete this data at any time.
              </Label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={submitting || !parentName || !consentChecked}
            >
              {submitting ? 'Granting Consent...' : 'Grant Consent'}
            </Button>
          </form>

          {/* Footer Links */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600 space-x-4">
              <a href="/privacy" className="text-blue-600 hover:underline">
                View Full Privacy Policy
              </a>
              <span>•</span>
              <a href="/contact" className="text-blue-600 hover:underline">
                Contact Us
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ParentalConsentVerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <ParentalConsentVerifyContent />
    </Suspense>
  );
}
