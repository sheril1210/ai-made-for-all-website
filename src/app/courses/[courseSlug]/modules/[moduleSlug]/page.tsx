// Module Viewing Page (Epic 4)

import { createClient } from '@/lib/supabase/server';
import { ModuleViewer } from '@/components/module/ModuleViewer';
import { redirect } from 'next/navigation';

interface ModulePageProps {
  params: {
    courseSlug: string;
    moduleSlug: string;
  };
}

export default async function ModulePage({ params }: ModulePageProps) {
  const supabase = createClient();

  // Get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch course
  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', params.courseSlug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .single();

  if (courseError || !course) {
    redirect('/courses');
  }

  // Fetch module
  const { data: module, error: moduleError } = await supabase
    .from('modules')
    .select('*')
    .eq('slug', params.moduleSlug)
    .eq('course_id', course.id)
    .is('deleted_at', null)
    .single();

  if (moduleError || !module) {
    redirect(`/courses/${params.courseSlug}`);
  }

  // Check enrollment
  const { data: enrollment } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', user.id)
    .eq('course_id', course.id)
    .is('deleted_at', null)
    .single();

  if (!enrollment) {
    redirect(`/courses/${params.courseSlug}`);
  }

  // Get student age group
  const { data: student } = await supabase
    .from('students')
    .select('age_group')
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .single();

  return (
    <div className="container mx-auto px-4 py-8">
      <ModuleViewer
        courseId={course.id}
        courseSlug={course.slug}
        module={module}
        userId={user.id}
        ageGroup={student?.age_group || '14-17'}
      />
    </div>
  );
}
