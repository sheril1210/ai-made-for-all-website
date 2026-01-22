'use client'

import React from 'react'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function CourseAdminNav() {
    const params = useParams()
    const pathname = usePathname()
    const courseId = params.courseId as string

    if (!courseId) return null

    const tabs = [
        { label: 'Basic Info', path: `/admin/courses/${courseId}/edit` },
        { label: 'Metadata', path: `/admin/courses/${courseId}/metadata` },
        { label: 'Modules', path: `/admin/courses/${courseId}/modules` },
        { label: 'Assessments', path: `/admin/courses/${courseId}/assessments` },
        { label: 'Publishing', path: `/admin/courses/${courseId}/publishing` },
    ]

    return (
        <div className="flex gap-1 border-b-2 border-slate-100 overflow-x-auto no-scrollbar mb-12">
            {tabs.map((tab) => {
                const isActive = pathname === tab.path
                return (
                    <Link
                        key={tab.path}
                        href={tab.path}
                        className={cn(
                            "px-8 py-4 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all border-b-2 -mb-[2px]",
                            isActive
                                ? "text-indigo-600 border-indigo-600 bg-indigo-50/30"
                                : "text-slate-400 border-transparent hover:text-indigo-400 hover:border-slate-200"
                        )}
                    >
                        {tab.label}
                    </Link>
                )
            })}
        </div>
    )
}
