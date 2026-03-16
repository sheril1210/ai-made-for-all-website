import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { createSessionClient } from '@/lib/supabase/server';
import { ClassAnalyticsDashboard } from '@/components/teacher/analytics/ClassAnalyticsDashboard';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface ClassAnalyticsPageProps {
  params: {
    id: string;
  };
}

export default async function ClassAnalyticsPage({ params }: ClassAnalyticsPageProps) {
  const classId = params.id;
  const supabase = createSessionClient();
  
  // Fetch class details to verify exists and get name using server client
  const { data: classData, error } = await supabase
    .from('teacher_classes')
    .select('class_name')
    .eq('id', classId)
    .is('deleted_at', null)
    .single();
  
  if (error || !classData) {
    console.error('Error fetching class for analytics:', error);
    notFound();
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link href="/teacher/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/teacher/classes" className="hover:text-primary transition-colors">Classes</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/teacher/classes/${classId}`} className="hover:text-primary transition-colors">{classData.class_name}</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">Analytics</span>
      </nav>
      
      <Suspense fallback={<AnalyticsSkeleton />}>
        <ClassAnalyticsDashboard 
          classId={classId} 
          className={classData.class_name} 
        />
      </Suspense>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-[400px] rounded-xl" />
      <Skeleton className="h-[500px] rounded-xl" />
    </div>
  );
}
