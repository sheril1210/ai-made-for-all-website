'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ModuleLayoutProps {
    sidebar: React.ReactNode
    children: React.ReactNode
}

export function ModuleLayout({ sidebar, rightSidebar, children }: ModuleLayoutProps & { rightSidebar?: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex h-screen bg-white">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Left Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-80 transform transition-transform duration-300 xl:relative xl:translate-x-0 bg-white border-r border-slate-200",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {sidebar}
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile Header */}
                <div className="xl:hidden sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">Course Content</span>
                    <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </Button>
                </div>

                <main className="flex-1 flex overflow-hidden">
                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto relative bg-white">
                        <div className="container mx-auto max-w-4xl py-8 px-4 md:py-12 md:px-8">
                            {children}
                        </div>
                    </div>

                    {/* Right Sidebar (Desktop Only) */}
                    {rightSidebar && (
                        <aside className="hidden lg:block w-80 border-l border-slate-100 bg-slate-50 overflow-y-auto">
                            <div className="p-6">
                                {rightSidebar}
                            </div>
                        </aside>
                    )}
                </main>
            </div>
        </div>
    )
}
