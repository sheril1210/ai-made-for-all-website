import Link from 'next/link'
import Image from 'next/image'
import { CourseWithDetails } from '@/types/course'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Users } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CourseCardProps {
    course: CourseWithDetails
    isEnrolled?: boolean
    isAuthenticated?: boolean
    isLocked?: boolean
}

export function CourseCard({ course, isEnrolled, isAuthenticated }: CourseCardProps) {
    const dreyfusColors = {
        beginner: 'bg-blue-100 text-blue-800',
        intermediate: 'bg-indigo-100 text-indigo-800',
        competent: 'bg-purple-100 text-purple-800',
        proficient: 'bg-pink-100 text-pink-800',
        expert: 'bg-red-100 text-red-800',
    }

    return (
        <Card className="flex h-full flex-col overflow-hidden transition-all hover:shadow-md focus-within:ring-2 focus-within:ring-primary">
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
                {course.thumbnail_url ? (
                    <Image
                        src={course.thumbnail_url}
                        alt={course.title}
                        fill
                        unoptimized
                        className="object-cover transition-transform hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-muted text-muted-foreground">
                        No Image
                    </div>
                )}
            </div>

            <CardHeader className="p-5 pb-2">
                <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge
                        variant="secondary"
                        className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                            dreyfusColors[course.dreyfus_stage as keyof typeof dreyfusColors] || 'bg-slate-100 text-slate-600'
                        )}
                    >
                        {course.dreyfus_stage}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <Users size={14} className="text-indigo-400" />
                        <span>{course.enrollment_count.toLocaleString()} enrolled</span>
                    </div>
                </div>
                <Link href={`/courses/${course.slug}`} className="group focus:outline-none">
                    <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">
                        {course.title}
                    </h3>
                </Link>
            </CardHeader>

            <CardContent className="flex-1 p-5 pt-2">
                <p className="line-clamp-3 text-sm text-slate-500 font-medium leading-relaxed mb-4">
                    {course.short_description || 'Learn advanced AI concepts with this comprehensive course.'}
                </p>
                <div className="flex flex-wrap gap-2">
                    {course.age_group.map((group) => (
                        <Badge key={group} variant="outline" className="text-[9px] font-black uppercase tracking-tighter border-slate-200 text-slate-500 px-2 py-0.5 rounded-md">
                            {group}
                        </Badge>
                    ))}
                </div>
            </CardContent>

            <CardFooter className="p-5 pt-0">
                {isEnrolled ? (
                    <Button asChild className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-200">
                        <Link href={`/courses/${course.slug}/learn`}>Continue Learning</Link>
                    </Button>
                ) : (
                    <Button asChild variant={isAuthenticated ? 'default' : 'secondary'} className={cn(
                        "w-full h-12 font-black uppercase tracking-widest rounded-xl transition-all",
                        isAuthenticated
                            ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-200"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                    )}>
                        <Link href={isAuthenticated ? `/courses/${course.slug}` : '/login?redirect=/courses'}>
                            {isAuthenticated ? 'View Details' : 'Login to Enroll'}
                        </Link>
                    </Button>
                )}
            </CardFooter>
        </Card>
    )
}
