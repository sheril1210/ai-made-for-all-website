'use client'

import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter, useSearchParams } from 'next/navigation'

export function HistoryFilters() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Get current filter from URL
    const currentType = searchParams.get('type') || 'all'

    const handleTypeChange = (value: string) => {
        const params = new URLSearchParams(searchParams)
        if (value === 'all') {
            params.delete('type')
        } else {
            params.set('type', value)
        }
        router.push(`?${params.toString()}`)
    }

    return (
        <div className="flex gap-4 mb-6">
            <Select value={currentType} onValueChange={handleTypeChange}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Activity" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Activity</SelectItem>
                    <SelectItem value="enrolled">Enrolled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
            </Select>

            {/* Placeholder for Date Filter (Future) */}
            {/* <Button variant="outline">This Month</Button> */}
        </div>
    )
}
