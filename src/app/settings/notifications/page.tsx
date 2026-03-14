/**
 * Notification Preferences Settings Page
 *
 * User can control which notifications they receive.
 *
 * Features:
 * - In-app notification toggles
 * - Email notification master toggle
 * - Role-specific sections (Parent, Teacher)
 * - Save/Cancel buttons
 * - Success toast on save
 *
 * @see Story 9.9: User Settings for Notification Preferences
 */

'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  type NotificationPreferences,
} from '@/hooks/notifications/useNotificationPreferences';
import { useAuth } from '@/contexts/auth';
import { cn } from '@/lib/utils';

const TOAST_DURATION = 3000;

export default function NotificationPreferencesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Get user roles to determine which sections to show
  const [isParent, setIsParent] = useState(false);
  const [isTeacher, setIsTeacher] = useState(false);

  // Middleware handles protection
  useEffect(() => {
    // No-op, reliance on middleware
  }, []);

  // Fetch preferences
  const { data: preferences, isLoading, error } = useNotificationPreferences(user?.id || '');
  const updateMutation = useUpdateNotificationPreferences();

  // Local state for form
  const [formData, setFormData] = useState<Partial<NotificationPreferences> | null>(null);

  // Initialize form when preferences load
  useEffect(() => {
    if (preferences) {
      setFormData(preferences);
    }
  }, [preferences]);

  // TODO: Get user roles from Supabase auth metadata or profiles table
  // For now, we'll show all sections as they are role-based in the UI

  const handleToggle = (field: keyof NotificationPreferences) => {
    if (!formData) return;
    setFormData({
      ...formData,
      [field]: !formData[field],
    });
  };

  const handleSave = async () => {
    if (!user || !formData) return;

    try {
      setIsSaving(true);
      await updateMutation.mutateAsync({
        userId: user.id,
        preferences: formData,
      });

      setToastMessage('Notification preferences saved');
      setShowToast(true);
      setTimeout(() => setShowToast(false), TOAST_DURATION);
    } catch (error) {
      console.error('Failed to save preferences:', error);
      setToastMessage('Failed to save preferences');
      setShowToast(true);
      setTimeout(() => setShowToast(false), TOAST_DURATION);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (preferences) {
      setFormData(preferences);
    }
  };

  if (!user) {
    return <div>Redirecting...</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading preferences...</p>
      </div>
    );
  }

  if (error || !formData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">Failed to load notification preferences</p>
          </div>
        </div>
      </div>
    );
  }

  const PreferenceToggle = ({
    label,
    description,
    field,
  }: {
    label: string;
    description: string;
    field: keyof NotificationPreferences;
  }) => {
    const isEnabled = formData[field] === true;

    return (
      <div className="border border-gray-200 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-medium text-gray-900">{label}</h3>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
          <button
            onClick={() => handleToggle(field)}
            className={cn(
              'relative inline-flex h-8 w-14 items-center rounded-full transition-colors',
              isEnabled ? 'bg-blue-600' : 'bg-gray-300'
            )}
            role="switch"
            aria-checked={isEnabled}
            aria-label={label}
          >
            <span
              className={cn(
                'inline-block h-6 w-6 transform rounded-full bg-white transition-transform',
                isEnabled ? 'translate-x-7' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-2">
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-900"
              aria-label="Go back"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Notification Preferences</h1>
          </div>
          <p className="text-gray-600 text-sm ml-10">Control which notifications you receive</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Toast Notification */}
        {showToast && (
          <div className="fixed top-4 right-4 bg-green-100 border border-green-400 text-green-800 px-4 py-3 rounded-lg shadow-lg z-50">
            {toastMessage}
          </div>
        )}

        {/* In-App Notifications Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">In-App Notifications</h2>

          <PreferenceToggle
            label="Assessment Results"
            description="Get notified when your assessment is graded"
            field="assessment_results"
          />

          <PreferenceToggle
            label="Certificate Earned"
            description="Celebrate when you earn a new certificate"
            field="certificate_earned"
          />

          <PreferenceToggle
            label="Stage Advancement"
            description="Know when you advance to the next Dreyfus stage"
            field="stage_advancement"
          />

          <PreferenceToggle
            label="Course Reminders (Optional)"
            description="Reminders to continue learning"
            field="course_reminders"
          />

          <PreferenceToggle
            label="Q&A Activity"
            description="Get notified when your questions receive replies or upvotes"
            field="qa_notifications"
          />
        </div>

        {/* Parent-Specific Notifications */}
        {isParent && (
          <div className="mb-8 bg-purple-50 p-4 rounded-lg border border-purple-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Parent-Specific</h2>

            <PreferenceToggle
              label="Child Activity Updates"
              description="Updates when your child completes activities"
              field="child_activity_updates"
            />

            <PreferenceToggle
              label="Child Achievements"
              description="Celebrate your child's milestones"
              field="child_achievements"
            />
          </div>
        )}

        {/* Teacher-Specific Notifications */}
        {isTeacher && (
          <div className="mb-8 bg-orange-50 p-4 rounded-lg border border-orange-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Teacher-Specific</h2>

            <PreferenceToggle
              label="Grading Queue Alerts"
              description="Know when assessments need grading"
              field="grading_queue_alerts"
            />

            <PreferenceToggle
              label="Student Questions"
              description="Notified when students post Q&A questions"
              field="student_questions"
            />

            <PreferenceToggle
              label="At-Risk Student Alerts"
              description="Early warning for students falling behind"
              field="at_risk_student_alerts"
            />
          </div>
        )}

        {/* Email Notifications Section */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Notifications</h2>

          <div className="border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-medium text-gray-900">Enable Email Notifications</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Receive notifications via email (Master Toggle)
                </p>
              </div>
              <button
                onClick={() => handleToggle('email_enabled')}
                className={cn(
                  'relative inline-flex h-8 w-14 items-center rounded-full transition-colors',
                  formData.email_enabled ? 'bg-blue-600' : 'bg-gray-300'
                )}
                role="switch"
                aria-checked={formData.email_enabled}
                aria-label="Enable email notifications"
              >
                <span
                  className={cn(
                    'inline-block h-6 w-6 transform rounded-full bg-white transition-transform',
                    formData.email_enabled ? 'translate-x-7' : 'translate-x-1'
                  )}
                />
              </button>
            </div>

            {formData.email_enabled && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-4">
                <p className="text-sm text-gray-700 font-medium mb-2">You'll receive emails for:</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>✓ Assessment results</li>
                  <li>✓ Certificate earned</li>
                  <li>✓ Stage advancement</li>
                  <li>✓ Weekly progress summary (every Monday at 9am)</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || updateMutation.isPending}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving || updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
