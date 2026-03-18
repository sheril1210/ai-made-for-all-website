'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface CoursePaginationProps {
    totalCount: number
    pageSize: number
    currentPage: number
}

export function CoursePagination({ totalCount, pageSize, currentPage }: CoursePaginationProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const totalPages = Math.ceil(totalCount / pageSize)

    if (totalPages <= 1) return null

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('page', page.toString())
        router.push(`/courses?${params.toString()}`)
    }

    const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

    // Show max 5 pages, centered around current
    let visiblePages = pages
    if (totalPages > 5) {
        const start = Math.max(0, Math.min(currentPage - 3, totalPages - 5))
        visiblePages = pages.slice(start, start + 5)
    }

    return (
        <div className="flex items-center justify-center gap-2 py-8">
            <Button
                variant="outline"
                size="icon"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
            >
                <ChevronLeft size={16} />
            </Button>

            {visiblePages[0] > 1 && <span className="px-2">...</span>}

            {visiblePages.map((page) => (
                <Button
                    key={page}
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    className="w-10"
                    onClick={() => handlePageChange(page)}
                    aria-current={currentPage === page ? 'page' : undefined}
                    aria-label={`Page ${page}`}
                >
                    {page}
                </Button>
            ))}

            {visiblePages[visiblePages.length - 1] < totalPages && <span className="px-2">...</span>}

            <Button
                variant="outline"
                size="icon"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
            >
                <ChevronRight size={16} />
            </Button>
        </div>
    )
}
