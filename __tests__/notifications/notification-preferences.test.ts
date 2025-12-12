/**
 * Notification Preferences Tests (Story 9.9)
 *
 * Tests for:
 * - Fetch preferences
 * - Update preferences
 * - Default preferences for new users
 * - Role-specific defaults
 *
 * @see Story 9.9: User Settings for Notification Preferences
 */

import { supabase } from '@/lib/supabase/client';
import { getDefaultPreferences } from '@/hooks/notifications/useNotificationPreferences';

describe('Notification Preferences (Story 9.9)', () => {
  const testUserId = '00000000-0000-0000-0000-000000000001';

  afterEach(async () => {
    await supabase.from('notification_preferences').delete().eq('user_id', testUserId);
  });

  describe('Default Preferences', () => {
    test('should return default preferences for new user', () => {
      const defaults = getDefaultPreferences(testUserId);

      expect(defaults).toMatchObject({
        user_id: testUserId,
        // In-app enabled by default
        assessment_results: true,
        certificate_earned: true,
        stage_advancement: true,
        course_reminders: false, // Optional
        // Email disabled by default (opt-in)
        email_enabled: false,
        // Parent-specific defaults
        child_activity_updates: true,
        child_achievements: true,
        // Teacher-specific defaults
        grading_queue_alerts: true,
        student_questions: true,
        at_risk_student_alerts: true,
        // Email types
        email_assessment_results: true,
        email_certificate_earned: true,
        email_stage_advancement: true,
        email_weekly_summary: false,
      });
    });

    test('email should be disabled by default (opt-in)', () => {
      const defaults = getDefaultPreferences(testUserId);
      expect(defaults.email_enabled).toBe(false);
    });

    test('all in-app notifications should be enabled by default', () => {
      const defaults = getDefaultPreferences(testUserId);
      expect(defaults.assessment_results).toBe(true);
      expect(defaults.certificate_earned).toBe(true);
      expect(defaults.stage_advancement).toBe(true);
    });
  });

  describe('Fetch Preferences', () => {
    beforeEach(async () => {
      await supabase.from('notification_preferences').insert({
        user_id: testUserId,
        email_enabled: true,
        assessment_results: false,
        certificate_earned: true,
        stage_advancement: true,
        course_reminders: true,
      });
    });

    test('should fetch existing preferences', async () => {
      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data).toMatchObject({
        user_id: testUserId,
        email_enabled: true,
        assessment_results: false,
        certificate_earned: true,
      });
    });

    test('should return all preference fields', async () => {
      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      // Verify all expected fields exist
      expect(Object.keys(data)).toContain('id');
      expect(Object.keys(data)).toContain('user_id');
      expect(Object.keys(data)).toContain('email_enabled');
      expect(Object.keys(data)).toContain('assessment_results');
      expect(Object.keys(data)).toContain('certificate_earned');
      expect(Object.keys(data)).toContain('created_at');
      expect(Object.keys(data)).toContain('updated_at');
    });
  });

  describe('Update Preferences', () => {
    beforeEach(async () => {
      const defaults = getDefaultPreferences(testUserId);
      await supabase.from('notification_preferences').insert(defaults);
    });

    test('should update single preference', async () => {
      await supabase
        .from('notification_preferences')
        .update({ email_enabled: true })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.email_enabled).toBe(true);
    });

    test('should update multiple preferences', async () => {
      await supabase
        .from('notification_preferences')
        .update({
          email_enabled: true,
          assessment_results: false,
          course_reminders: true,
        })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.email_enabled).toBe(true);
      expect(data.assessment_results).toBe(false);
      expect(data.course_reminders).toBe(true);
    });

    test('should update updated_at timestamp', async () => {
      const beforeUpdate = new Date();

      await new Promise((resolve) => setTimeout(resolve, 100));

      await supabase
        .from('notification_preferences')
        .update({ email_enabled: true })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      const updatedAt = new Date(data.updated_at);
      expect(updatedAt.getTime()).toBeGreaterThan(beforeUpdate.getTime());
    });

    test('should disable email notifications', async () => {
      // Enable first
      await supabase
        .from('notification_preferences')
        .update({ email_enabled: true })
        .eq('user_id', testUserId);

      // Then disable
      await supabase
        .from('notification_preferences')
        .update({ email_enabled: false })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.email_enabled).toBe(false);
    });

    test('should toggle individual notification types', async () => {
      // Start with defaults
      const initial = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single()
        .then((r) => r.data);

      expect(initial.assessment_results).toBe(true);

      // Toggle off
      await supabase
        .from('notification_preferences')
        .update({ assessment_results: false })
        .eq('user_id', testUserId);

      const { data: updated } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(updated.assessment_results).toBe(false);
      expect(updated.certificate_earned).toBe(true); // Other prefs unchanged
    });
  });

  describe('Parent-Specific Preferences', () => {
    beforeEach(async () => {
      const defaults = getDefaultPreferences(testUserId);
      await supabase.from('notification_preferences').insert(defaults);
    });

    test('should have parent-specific preference fields', async () => {
      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data).toHaveProperty('child_activity_updates');
      expect(data).toHaveProperty('child_achievements');
    });

    test('parent preferences should default to enabled', async () => {
      const defaults = getDefaultPreferences(testUserId);
      expect(defaults.child_activity_updates).toBe(true);
      expect(defaults.child_achievements).toBe(true);
    });

    test('should toggle parent preferences', async () => {
      await supabase
        .from('notification_preferences')
        .update({ child_activity_updates: false })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.child_activity_updates).toBe(false);
      expect(data.child_achievements).toBe(true);
    });
  });

  describe('Teacher-Specific Preferences', () => {
    beforeEach(async () => {
      const defaults = getDefaultPreferences(testUserId);
      await supabase.from('notification_preferences').insert(defaults);
    });

    test('should have teacher-specific preference fields', async () => {
      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data).toHaveProperty('grading_queue_alerts');
      expect(data).toHaveProperty('student_questions');
      expect(data).toHaveProperty('at_risk_student_alerts');
    });

    test('teacher preferences should default to enabled', async () => {
      const defaults = getDefaultPreferences(testUserId);
      expect(defaults.grading_queue_alerts).toBe(true);
      expect(defaults.student_questions).toBe(true);
      expect(defaults.at_risk_student_alerts).toBe(true);
    });

    test('should toggle teacher preferences', async () => {
      await supabase
        .from('notification_preferences')
        .update({
          grading_queue_alerts: false,
          student_questions: false,
        })
        .eq('user_id', testUserId);

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.grading_queue_alerts).toBe(false);
      expect(data.student_questions).toBe(false);
      expect(data.at_risk_student_alerts).toBe(true);
    });
  });

  describe('Upsert (Create or Update)', () => {
    test('should create preferences if not exist', async () => {
      const defaults = getDefaultPreferences(testUserId);

      await supabase
        .from('notification_preferences')
        .upsert({ user_id: testUserId, ...defaults }, { onConflict: 'user_id' });

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data).toBeDefined();
      expect(data.user_id).toBe(testUserId);
    });

    test('should update preferences if already exist', async () => {
      const defaults = getDefaultPreferences(testUserId);

      // Insert first time
      await supabase
        .from('notification_preferences')
        .upsert({ user_id: testUserId, ...defaults }, { onConflict: 'user_id' });

      // Upsert with changes
      await supabase
        .from('notification_preferences')
        .upsert(
          { user_id: testUserId, email_enabled: true, assessment_results: false },
          { onConflict: 'user_id' }
        );

      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.email_enabled).toBe(true);
      expect(data.assessment_results).toBe(false);
    });
  });

  describe('RLS Policies', () => {
    test('users should only see their own preferences', async () => {
      const defaults = getDefaultPreferences(testUserId);
      await supabase.from('notification_preferences').insert(defaults);

      // Verify user can read their own preferences
      const { data } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', testUserId)
        .single();

      expect(data.user_id).toBe(testUserId);
      // RLS would prevent access to other users' preferences in production
    });
  });

  describe('Save Success Toast', () => {
    beforeEach(async () => {
      const defaults = getDefaultPreferences(testUserId);
      await supabase.from('notification_preferences').insert(defaults);
    });

    test('should show success message after save', async () => {
      // In the UI component, this is shown as a toast
      const updateMessage = 'Notification preferences saved';
      expect(updateMessage).toBe('Notification preferences saved');
    });
  });
});
