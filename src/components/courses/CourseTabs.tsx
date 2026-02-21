
'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CourseTabsProps {
    overviewContent: React.ReactNode
    qaContent: React.ReactNode
    canAccessQA: boolean
}

export function CourseTabs({ overviewContent, qaContent, canAccessQA }: CourseTabsProps) {
    return (
        <Tabs defaultValue="overview" className="w-full">
            <TabsList className="mb-8 inline-flex h-12 items-center justify-center rounded-xl bg-slate-100 p-1 text-slate-500 w-auto">
                <TabsTrigger
                    value="overview"
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-bold ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm"
                >
                    Course Content
                </TabsTrigger>
                <TabsTrigger
                    value="qa"
                    disabled={!canAccessQA}
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-bold ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm"
                >
                    Q&A & Discussion
                </TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-0 space-y-12 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                {overviewContent}
            </TabsContent>
            <TabsContent value="qa" className="mt-0 animate-in fade-in-50 slide-in-from-bottom-2 duration-500">
                {qaContent}
            </TabsContent>
        </Tabs>
    )
}
