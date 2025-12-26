import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@supabase/ssr';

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
    const cookieStore = cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
        },
      }
    );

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

    // 2) Get parent profile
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

    // 3) Verify user has parent role
    const { data: parentRole } = await supabase
      .from('profile_roles')
      .select('role_name')
      .eq('user_id', session.user.id)
      .eq('role_name', 'parent')
      .eq('deleted_at', null)
      .maybeSingle();

    if (!parentRole) {
      return NextResponse.json(
        { error: 'Only parent users can create child accounts' },
        { status: 403 }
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
      `${fullName.toLowerCase().replace(/\s+/g, '')}+${
        Date.now()
      }@temp.aimadeforall.com`;

    // 7) Create auth user (temporary password)
    const tempPassword = crypto.randomUUID();

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: childEmail,
      password: tempPassword,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (authError || !authData.user) {
      console.error('Error creating auth user:', authError);
      return NextResponse.json(
        { error: 'Failed to create student account' },
        { status: 500 }
      );
    }

    const childId = authData.user.id;

    // 8) Create or update profile
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: childId,
        full_name: fullName,
        email: childEmail,
        account_status: 'active', // Auto-active since parent created it
      });

    if (profileError) {
      console.error('Error creating profile:', profileError);
      return NextResponse.json(
        { error: 'Failed to create student profile' },
        { status: 500 }
      );
    }

    // 9) Add student role
    const { error: roleError } = await supabase
      .from('profile_roles')
      .insert({
        user_id: childId,
        role_name: 'student',
      });

    if (roleError) {
      console.error('Error adding student role:', roleError);
      // continue; not fatal
    }

    // 10) Create student record
    const { error: studentError } = await supabase.from('students').insert({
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
      const { error: consentError } = await supabase
        .from('parental_consents')
        .insert({
          student_id: childId,
          parent_email: parentProfile.email,
          parent_name: parentProfile.full_name,
          consent_given_at: new Date().toISOString(),
        });

      if (consentError) {
        console.error('Error creating consent record:', consentError);
        // continue; not fatal for linking
      }
    }

    // 12) Create parent-child link with active status
    const { data: link, error: linkError } = await supabase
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
