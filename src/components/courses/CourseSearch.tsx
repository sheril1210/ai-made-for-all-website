'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search } from 'lucide-react'

export function CourseSearch() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [value, setValue] = useState(searchParams.get('search') || '')

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString())
            if (!value) {
                params.delete(name)
            } else {
                params.set(name, value)
            }
            // Reset to page 1 on search
            params.delete('page')
            return params.toString()
        },
        [searchParams]
    )

    useEffect(() => {
        const timer = setTimeout(() => {
            if (value !== (searchParams.get('search') || '')) {
                router.push(`/courses?${createQueryString('search', value)}`)
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [value, createQueryString, router, searchParams])

    return (
        <div className="flex gap-2 w-full max-w-2xl mx-auto">
            <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-600 transition-colors" aria-hidden="true" />
                <Input
                    type="text"
                    placeholder="Search courses by title or description..."
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="h-14 pl-12 rounded-2xl border-2 border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white font-bold text-slate-700 transition-all placeholder:text-slate-500 placeholder:font-medium"
                    aria-label="Search courses"
                />
            </div>
            <Button
                onClick={() => router.push(`/courses?${createQueryString('search', value)}`)}
                className="h-14 px-8 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl transition-all border-b-4 border-slate-700 active:border-b-0 active:translate-y-1 hidden sm:flex"
            >
                Search
            </Button>
        </div>
    )
}
