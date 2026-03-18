'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { X } from 'lucide-react'

const DREYFUS_STAGES = [
    { label: 'All Stages', value: 'all' },
    { label: 'Beginner', value: 'beginner' },
    { label: 'Intermediate', value: 'intermediate' },
    { label: 'Competent', value: 'competent' },
    { label: 'Proficient', value: 'proficient' },
    { label: 'Expert', value: 'expert' },
]

const AGE_GROUPS = [
    { label: 'All Ages', value: 'all' },
    { label: '10-13', value: '10-13' },
    { label: '14-17', value: '14-17' },
    { label: '18-22', value: '18-22' },
]

const REGIONS = [
    { label: 'All Regions', value: 'all' },
    { label: 'UAE', value: 'UAE' },
    { label: 'India', value: 'India' },
    { label: 'Global', value: 'Global' },
]

const SORT_OPTIONS = [
    { label: 'Most Recent', value: 'recent' },
    { label: 'Most Popular', value: 'popular' },
    { label: 'Title A-Z', value: 'title' },
]

export function CourseFilters() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString())
            if (value === 'all' || !value) {
                params.delete(name)
            } else {
                params.set(name, value)
            }
            // Reset to page 1 on filter change
            params.delete('page')
            return params.toString()
        },
        [searchParams]
    )

    const handleFilterChange = (name: string, value: string) => {
        router.push(`/courses?${createQueryString(name, value)}`)
    }

    const activeFilters = [
        { key: 'dreyfus', label: DREYFUS_STAGES.find(s => s.value === searchParams.get('dreyfus'))?.label },
        { key: 'age', label: AGE_GROUPS.find(s => s.value === searchParams.get('age'))?.label },
        { key: 'region', label: REGIONS.find(s => s.value === searchParams.get('region'))?.label },
    ].filter(f => f.label && f.label !== 'All Stages' && f.label !== 'All Ages' && f.label !== 'All Regions')

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 p-6 bg-white/50 backdrop-blur-sm border-x border-t border-slate-200 rounded-t-3xl shadow-sm">
                <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-4 bg-indigo-600 rounded-full" />
                        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Filter by:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="w-full sm:w-48 group">
                            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Dreyfus Stage</label>
                            <Select
                                value={searchParams.get('dreyfus') || 'all'}
                                onValueChange={(v) => handleFilterChange('dreyfus', v)}
                            >
                                <SelectTrigger className="filter-dropdown-trigger">
                                    <SelectValue placeholder="Dreyfus Stage" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-2 border-slate-200 shadow-xl">
                                    {DREYFUS_STAGES.map((s) => (
                                        <SelectItem key={s.value} value={s.value} className="font-bold uppercase tracking-widest text-[10px] py-3">{s.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full sm:w-48 group">
                            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Age Group</label>
                            <Select
                                value={searchParams.get('age') || 'all'}
                                onValueChange={(v) => handleFilterChange('age', v)}
                            >
                                <SelectTrigger className="filter-dropdown-trigger">
                                    <SelectValue placeholder="Age Group" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-2 border-slate-200 shadow-xl">
                                    {AGE_GROUPS.map((s) => (
                                        <SelectItem key={s.value} value={s.value} className="font-bold uppercase tracking-widest text-[10px] py-3">{s.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full sm:w-48 group">
                            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Region</label>
                            <Select
                                value={searchParams.get('region') || 'all'}
                                onValueChange={(v) => handleFilterChange('region', v)}
                            >
                                <SelectTrigger className="filter-dropdown-trigger">
                                    <SelectValue placeholder="Region" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-2 border-slate-200 shadow-xl">
                                    {REGIONS.map((s) => (
                                        <SelectItem key={s.value} value={s.value} className="font-bold uppercase tracking-widest text-[10px] py-3">{s.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="w-full sm:w-48 space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-4 bg-slate-400 rounded-full" />
                        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Sort By:</span>
                    </div>
                    <Select
                        value={searchParams.get('sort') || 'recent'}
                        onValueChange={(v) => handleFilterChange('sort', v)}
                    >
                        <SelectTrigger className="filter-dropdown-trigger">
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-2 border-slate-200 shadow-xl">
                            {SORT_OPTIONS.map((s) => (
                                <SelectItem key={s.value} value={s.value} className="font-bold uppercase tracking-widest text-[10px] py-3">{s.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 px-6 py-4 bg-white/30 border-x border-b border-slate-200 rounded-b-3xl">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Filters:</span>
                    {activeFilters.map((f) => (
                        <Badge key={f.key} variant="secondary" className="filter-chip gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full font-black uppercase tracking-widest text-[10px]">
                            {f.label}
                            <button
                                onClick={() => handleFilterChange(f.key!, 'all')}
                                className="hover:text-indigo-800 transition-colors"
                                aria-label={`Remove filter ${f.label}`}
                            >
                                <X size={14} />
                            </button>
                        </Badge>
                    ))}
                    <button
                        onClick={() => {
                            const params = new URLSearchParams(searchParams.toString())
                            params.delete('dreyfus')
                            params.delete('age')
                            params.delete('region')
                            router.push(`/courses?${params.toString()}`)
                        }}
                        className="text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-700 hover:underline transition-all ml-2"
                    >
                        Clear All
                    </button>
                </div>
            )}
        </div>
    )
}
