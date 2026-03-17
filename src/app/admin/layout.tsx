'use client'

/**
 * Admin Shared Layout
 * Provides consistent navigation and branding for all admin pages.
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Shield, LayoutDashboard, BookOpen, Users, Settings, Award, LogOut, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const NAV_ITEMS = [
    { name: 'Dashboard', href: '/admin/analytics', icon: LayoutDashboard },
    { name: 'Reports', href: '/admin/reports', icon: FileText },
    { name: 'Moderation', href: '/admin/moderation', icon: Shield },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen },
    { name: 'Lesson Plans', href: '/admin/lesson-plans', icon: FileText },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Certificates', href: '/admin/certificates', icon: Award },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Admin Header */}
            <header className="bg-slate-900 border-b border-white/10 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        {/* Logo */}
                        <Link href="/admin/dashboard" className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <Shield size={18} className="text-white" />
                            </div>
                            <div className="hidden sm:block">
                                <h1 className="text-sm font-black text-white tracking-widest uppercase italic">
                                    AI MADE FOR ALL
                                </h1>
                            </div>
                        </Link>

                        {/* Admin Badge */}
                        <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            Admin Panel
                        </div>

                        {/* Main Nav */}
                        <nav className="hidden md:flex items-center gap-1">
                            {NAV_ITEMS.map((item) => {
                                const isActive = pathname.startsWith(item.href)
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "px-4 py-2 text-xs font-black uppercase tracking-widest transition-all rounded-lg flex items-center gap-2",
                                            isActive
                                                ? "text-indigo-400 bg-white/5"
                                                : "text-slate-400 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <item.icon size={14} />
                                        {item.name}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleLogout}
                            className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-2 group"
                        >
                            <LogOut size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                            Log Out
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1">
                {children}
            </main>
        </div>
    )
}
