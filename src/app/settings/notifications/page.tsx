/**
 * Notification Preferences Settings Page
 *
 * User can control which notifications they receive.
 * Matches Epic 9, Story 9.9 requirements and UI design.
 */

'use client';

// Prevent static generation - requires user authentication
export const dynamic = 'force-dynamic';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronLeft, Bell, Mail, Info } from 'lucide-react';
import { toast } from 'sonner';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  type NotificationPreferences,
} from '@/hooks/notifications/useNotificationPreferences';
import { useAuth } from '@/contexts/auth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase/client';
import { useQuery } from '@tanstack/react-query';

export default function NotificationPreferencesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  // Fetch user roles to filter sections
  const { data: userRoles } = useQuery({
    queryKey: ['user-roles', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profile_roles')
        .select('roles!inner(name)')
        .eq('user_id', user!.id)
        .is('deleted_at', null);
      
      if (error) {
        console.error('Error fetching roles:', error);
        return [];
      }
      
      return data.map((r: any) => r.roles.name);
    },
    enabled: !!user?.id,
  });

  const isParent = userRoles?.includes('parent') || userRoles?.includes('admin');
  const isTeacher = userRoles?.includes('teacher') || userRoles?.includes('admin');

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

  const handleToggle = (field: keyof NotificationPreferences, value: boolean) => {
    if (!formData) return;
    
    // Create new form data object
    const newFormData: any = {
      ...formData,
      [field]: value,
    };

    // Story 9.9 Improvement: Behavior of Email Master Toggle
    // If user turns ON email notifications, ensure the standard types are also enabled
    // if they were all previously off (to provide a better starting point)
    if (field === 'email_notifications' && value === true) {
      const emailFields: (keyof NotificationPreferences)[] = [
        'email_assessment_results',
        'email_certificate_earned',
        'email_stage_advancement'
      ];
      
      // If all relevant email sub-fields are currently off, turn them on
      const allOff = emailFields.every(f => !formData[f]);
      if (allOff) {
        emailFields.forEach(f => {
          newFormData[f] = true;
        });
      }
    }

    setFormData(newFormData);
  };

  const handleSave = async () => {
    if (!user || !formData) return;

    try {
      setIsSaving(true);
      await updateMutation.mutateAsync({
        userId: user.id,
        preferences: formData,
      });

      // Show success feedback
      toast.success('Notification preferences saved', {
        description: 'Your changes have been applied successfully.'
      });
    } catch (error) {
      console.error('Failed to save preferences:', error);
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (preferences) {
      setFormData(preferences);
      toast.info('Changes discarded');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600 font-medium">Please sign in to access settings.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-600 font-medium">Loading your preferences...</p>
        </div>
      </div>
    );
  }

  if (error || !formData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-100 bg-red-50/30">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center gap-2">
              <Info className="w-5 h-5" />
              Error Loading Preferences
            </CardTitle>
            <CardDescription className="text-red-600/80">
              We couldn&apos;t retrieve your notification settings. Please try again later.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              variant="outline" 
              className="w-full border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const NotificationRow = ({
    title,
    description,
    field,
  }: {
    title: string;
    description: string;
    field: keyof NotificationPreferences;
  }) => (
    <div className="flex items-center justify-between p-4 border rounded-xl bg-white shadow-sm hover:border-indigo-100 transition-all group">
      <div className="space-y-0.5">
        <Label htmlFor={field} className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
          {title}
        </Label>
        <p className="text-sm text-slate-500 font-medium">
          {description}
        </p>
      </div>
      <Switch 
        id={field}
        checked={!!formData[field]}
        onCheckedChange={(checked) => handleToggle(field, checked)}
        disabled={isSaving}
        className="data-[state=checked]:bg-indigo-600"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header with Breadcrumbs */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <nav className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400 mb-4">
            <button 
              onClick={() => router.push('/settings')}
              className="hover:text-indigo-600 transition-colors"
            >
              Settings
            </button>
            <span className="text-slate-200">/</span>
            <span className="text-indigo-600">Notifications</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100">
                  <Bell className="w-6 h-6 text-white" />
                </div>
                Notification Preferences
              </h1>
              <p className="text-slate-500 font-medium mt-2 max-w-xl">
                Control how and when you want to be notified about activity on the platform.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* In-App Notifications Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Bell className="w-4 h-4 text-indigo-600" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">In-App Notifications</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <NotificationRow 
              title="Assessment Results"
              description="Know when your assessment is graded"
              field="assessment_results"
            />
            <NotificationRow 
              title="Certificate Earned"
              description="Celebrate when you earn a new certificate"
              field="certificate_earned"
            />
            <NotificationRow 
              title="Stage Advancement"
              description="Know when you advance to the next Dreyfus stage"
              field="stage_advancement"
            />
            <NotificationRow 
              title="Course Reminders"
              description="Stay on track with personalized learning prompts"
              field="course_reminders"
            />
            <NotificationRow 
              title="Q&A Activity"
              description="Replies to your questions or upvotes"
              field="qa_notifications"
            />
          </div>
        </section>

        {/* Role-Specific Sections */}
        {(isParent || isTeacher) && (
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Info className="w-4 h-4 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {isParent ? 'Parent Settings' : 'Teacher Settings'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isParent && (
                <>
                  <NotificationRow 
                    title="Child Activity Updates"
                    description="Updates when your child completes modules"
                    field="child_activity_updates"
                  />
                  <NotificationRow 
                    title="Child Achievements"
                    description="Celebrate your child's milestones"
                    field="child_achievements"
                  />
                </>
              )}
              {isTeacher && (
                <>
                  <NotificationRow 
                    title="Grading Queue Alerts"
                    description="Know when assessments need your review"
                    field="grading_queue_alerts"
                  />
                  <NotificationRow 
                    title="Student Questions"
                    description="Notified when students post Q&A questions"
                    field="student_questions"
                  />
                  <NotificationRow 
                    title="At-Risk Student Alerts"
                    description="Early warning for students falling behind"
                    field="at_risk_student_alerts"
                  />
                </>
              )}
            </div>
          </section>
        )}

        {/* Email Notifications Section */}
        <section className="space-y-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Mail className="w-4 h-4 text-amber-600" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Email Notifications</h2>
          </div>

          <Card className={cn(
            "border-2 transition-all duration-300 rounded-[2rem]",
            formData.email_notifications ? "border-indigo-100 shadow-xl shadow-indigo-50" : "border-slate-100"
          )}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
              <div className="space-y-1">
                <CardTitle className="text-xl font-black flex items-center gap-2">
                  Enable Email Notifications
                </CardTitle>
                <CardDescription className="text-slate-500 font-medium leading-relaxed max-w-md">
                  Enable this to receive high-priority updates and summaries via email. 
                  You can fine-tune specific types below.
                </CardDescription>
              </div>
              <Switch 
                checked={!!formData.email_notifications}
                onCheckedChange={(checked) => handleToggle('email_notifications', checked)}
                disabled={isSaving}
                className="scale-125 data-[state=checked]:bg-indigo-600"
              />
            </CardHeader>
            
            {formData.email_notifications && (
              <CardContent className="space-y-8 animate-in slide-in-from-top-2 duration-300">
                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Included Notifications</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <NotificationRow 
                      title="Assessment Results"
                      description="Grading notifications via email"
                      field="email_assessment_results"
                    />
                    <NotificationRow 
                      title="Certificate Earned"
                      description="Earned rewards sent to your inbox"
                      field="email_certificate_earned"
                    />
                    <NotificationRow 
                      title="Stage Advancement"
                      description="Progress updates delivered to you"
                      field="email_stage_advancement"
                    />
                    <NotificationRow 
                      title="Weekly Summary"
                      description="Review of your learning progress every Monday"
                      field="email_weekly_summary"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                  <div className="p-2 bg-indigo-600 rounded-lg shrink-0 mt-0.5">
                    <Info className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-indigo-900">Registered Email Address</h4>
                    <p className="text-sm font-bold text-indigo-700/80 mb-2">{user?.email}</p>
                    <p className="text-xs font-medium text-indigo-600/60 leading-relaxed">
                      Emails are sent to your account email address. Weekly summaries are 
                      sent every Monday at 9:00 AM UTC.
                    </p>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </section>

        {/* Form Actions */}
        <section className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-8 border-t border-slate-100">
          <Button 
            variant="ghost" 
            onClick={handleCancel}
            disabled={isSaving}
            className="w-full sm:w-auto h-12 px-8 font-bold text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-2xl transition-all"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={isSaving || updateMutation.isPending}
            className="w-full sm:w-auto h-12 px-8 font-black bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg shadow-indigo-100 transition-all hover:-translate-y-0.5"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Saving Changes...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </section>
      </main>

      <footer className="mt-8 py-12 border-t border-slate-100 bg-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest leading-loose">
            AI Made For All &copy; 2026<br />
            <span className="text-[10px] opacity-50">Manage your notifications to enhance your learning experience.</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
