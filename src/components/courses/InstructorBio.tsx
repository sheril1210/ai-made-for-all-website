import React from 'react'
import { User, Award, GraduationCap } from 'lucide-react'

interface InstructorBioProps {
    instructorId: string | null
}

export async function InstructorBio({ instructorId }: InstructorBioProps) {
    // In a real app, fetch instructor profile from the DB using instructorId
    // For now, using a placeholder
    const instructor = {
        name: 'Dr. Sarah Johnson',
        title: 'AI Education Specialist',
        bio: '10+ years teaching AI to students worldwide. Specialist in making complex AI concepts accessible to all learners.',
        experience: '10+ Years',
        award: 'Global AI Educator Award'
    }

    return (
        <section className="p-8 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-bl-full blur-2xl" />

            <div className="relative z-10 space-y-8">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
                        <User size={32} className="text-indigo-400" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-black tracking-tight">{instructor.name}</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">{instructor.title}</p>
                    </div>
                </div>

                <p className="text-sm font-medium text-slate-400 leading-relaxed italic border-l-2 border-indigo-500/30 pl-4">
                    {instructor.bio}
                </p>

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <GraduationCap size={16} className="text-indigo-400" />
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Experience</p>
                        <p className="text-xs font-black uppercase tracking-tight">{instructor.experience}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <Award size={16} className="text-indigo-400" />
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Recognition</p>
                        <p className="text-xs font-black uppercase tracking-tight truncate">{instructor.award}</p>
                    </div>
                </div>
            </div>
        </section>
    )
}
