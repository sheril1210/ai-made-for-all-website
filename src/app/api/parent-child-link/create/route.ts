export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const fetchCache = 'force-no-store';

import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createRouteHandlerClient, createAdminClient } from '@/lib/supabase/server';
const createChildSchema = z.object({
  fullName: z.string().min(2).max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  email: z.string().email().optional(),
  relationship: z
    .enum(['parent', 'guardian', 'grandparent', 'other'])
    .default('parent'),
});
/**
 * POST /api/parent-child-link/create
 * Story 2.5: Create new student account and link to parent
 * Auto-grants parental consent if child is under 13
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(cookies());
    // 1) Verify user is authenticated (get session)
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (sessionError || !session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    // 2) Verify user has parent role - correctly join with roles table
    const { data: parentRole } = await supabase
      .from('profile_roles')
      .select(`
        id,
        roles!inner (
          name
        )
      `)
      .eq('user_id', session.user.id)
      .eq('roles.name', 'parent')
      .is('deleted_at', null)
      .maybeSingle();
    if (!parentRole) {
      return NextResponse.json(
        { error: 'Only parent users can create child accounts' },
        { status: 403 }
      );
    }
    // 3) Get parent profile details
    const { data: parentProfile, error: parentError } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', session.user.id)
      .single();
    if (parentError || !parentProfile) {
      return NextResponse.json(
        { error: 'Parent profile not found' },
        { status: 404 }
      );
    }
    // 4) Parse and validate request body
    const body = await request.json();
    const { fullName, dateOfBirth, email, relationship } =
      createChildSchema.parse(body);
    // 5) Calculate age and age group
    const dob = new Date(dateOfBirth);
    const today = new Date();
    const yearDiff = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();
    const actualAge =
      monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)
        ? yearDiff - 1
        : yearDiff;
    // Validate age is within range (10-22)
    if (actualAge < 10 || actualAge > 22) {
      return NextResponse.json(
        { error: 'Student must be between 10 and 22 years old' },
        { status: 400 }
      );
    }
    let ageGroup: '10-13' | '14-17' | '18-22';
    if (actualAge >= 10 && actualAge <= 13) {
      ageGroup = '10-13';
    } else if (actualAge >= 14 && actualAge <= 17) {
      ageGroup = '14-17';
    } else {
      ageGroup = '18-22';
    }
    // 6) Generate temporary email if not provided
    const childEmail =
      email ||
      `${fullName.toLowerCase().replace(/\s+/g, '')}+${Date.now()
      }@temp.aimadeforall.com`;
    // 7) Create auth user using ADMIN client
    // This avoids signing out the current parent user
    const adminSupabase = createAdminClient();
    const tempPassword = Math.random().toString(36).slice(-12);
    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email: childEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });
    if (authError || !authData.user) {
      console.error('Error creating auth user:', authError);
      return NextResponse.json(
        { error: `Failed to create student account: ${authError?.message}` },
        { status: 500 }
      );
    }
    const childId = authData.user.id;
    // 8) Create or update profile
    const { error: profileError } = await adminSupabase
      .from('profiles')
      .upsert({
        id: childId,
        full_name: fullName,
        email: childEmail,
        account_status: 'active',
      });
    if (profileError) {
      console.error('Error creating profile:', profileError);
      return NextResponse.json(
        { error: 'Failed to create student profile' },
        { status: 500 }
      );
    }
    // 9) Add student role
    // First find the student role ID
    const { data: roleData } = await adminSupabase
      .from('roles')
      .select('id')
      .eq('name', 'student')
      .single();
    if (roleData) {
      await adminSupabase
        .from('profile_roles')
        .insert({
          user_id: childId,
          role_id: roleData.id,
        });
    }
    // 10) Create student record
    const { error: studentError } = await adminSupabase.from('students').insert({
      id: childId,
      date_of_birth: dateOfBirth,
      age_group: ageGroup,
    });
    if (studentError) {
      console.error('Error creating student record:', studentError);
      return NextResponse.json(
        { error: 'Failed to create student record' },
        { status: 500 }
      );
    }
    // 11) If under 13, auto-grant parental consent
    if (ageGroup === '10-13') {
      const { error: consentError } = await adminSupabase
        .from('parental_consents')
        .insert({
          student_id: childId,
          parent_email: parentProfile.email,
          parent_name: parentProfile.full_name,
          consent_given_at: new Date().toISOString(),
        });
      if (consentError) {
        console.error('Error creating consent record:', consentError);
      }
    }
    // 12) Create parent-child link with active status
    const { data: link, error: linkError } = await adminSupabase
      .from('parent_child_links')
      .insert({
        parent_id: session.user.id,
        child_id: childId,
        relationship,
        status: 'active',
        linked_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (linkError) {
      console.error('Error creating parent-child link:', linkError);
      return NextResponse.json(
        { error: 'Failed to create parent-child link' },
        { status: 500 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Child account created and linked successfully',
      child: {
        id: childId,
        fullName,
        age: actualAge,
        ageGroup,
        email: childEmail,
      },
      linkId: link.id,
      consentAutoGranted: ageGroup === '10-13',
    });
  } catch (error) {
    console.error('Error creating child account:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
