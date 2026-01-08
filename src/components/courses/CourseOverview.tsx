import React from 'react'
import { Course, CoursePrerequisite } from '@/types/course'
import { CheckCircle2, AlertCircle } from 'lucide-react'

interface CourseOverviewProps {
    course: Course
    prerequisites: CoursePrerequisite[]
}

export function CourseOverview({ course, prerequisites }: CourseOverviewProps) {
    return (
        <div className="space-y-12">
            {/* About Section */}
            <section className="p-8 sm:p-10 rounded-[2.5rem] bg-white border border-slate-100 shadow-xl overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-bl-[100%] z-0" />
                <div className="relative z-10 space-y-6">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 flex items-center gap-3">
                        <span className="h-px w-8 bg-indigo-200"></span>
                        About This Course
                    </h2>
                    <div
                        className="prose prose-slate prose-lg max-w-none text-slate-500 font-medium leading-relaxed italic"
                        dangerouslySetInnerHTML={{ __html: course.description || '' }}
                    />
                </div>
            </section>

            {/* Prerequisites Section */}
            <section className="p-8 sm:p-10 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors" />
                <div className="relative z-10 space-y-8">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-3">
                        <span className="h-px w-8 bg-indigo-800"></span>
                        Prerequisites
                    </h2>

                    <div className="grid gap-4">
                        {prerequisites.length > 0 ? (
                            prerequisites.map((p) => (
                                <div key={p.id} className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                                    <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={20} />
                                    <div className="space-y-1">
                                        <span className="text-sm font-black uppercase tracking-tight">Required Course</span>
                                        <p className="text-slate-400 text-xs font-medium italic">Course ID: {p.prerequisite_course_id}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex items-center gap-4 p-6 rounded-2xl bg-white/5 border border-white/10">
                                <CheckCircle2 className="text-emerald-400" size={24} />
                                <p className="text-base font-black uppercase tracking-tight">None - This is a beginner-friendly course</p>
                            </div>
                        )}

                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                            <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={20} />
                            <span className="text-sm font-black uppercase tracking-tight text-slate-300">Basic computer literacy recommended</span>
                        </div>
                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                            <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={20} />
                            <span className="text-sm font-black uppercase tracking-tight text-slate-300">Curiosity and eagerness to learn!</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
