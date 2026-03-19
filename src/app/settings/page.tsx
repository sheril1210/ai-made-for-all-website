'use client'

import Link from 'next/link'
import { Settings, Accessibility, Bell, User, ChevronRight, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const SETTINGS_OPTIONS = [
    {
        title: 'Accessibility',
        description: 'Manage font size, high contrast, and screen reader options.',
        icon: Accessibility,
        href: '/settings/accessibility',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50'
    },
    {
        title: 'Notifications',
        description: 'Choose what alerts you want to receive and how.',
        icon: Bell,
        href: '/settings/notifications',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50'
    },
    {
        title: 'Profile Settings',
        description: 'Update your personal information and biography.',
        icon: User,
        href: '/profile',
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50'
    }
]

export default function SettingsPage() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="mb-6">
                <Link 
                    href="/dashboard" 
                    className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors w-fit mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                    <Settings className="w-10 h-10 text-indigo-600" aria-hidden="true" />
                    Settings
                </h1>
                <p className="text-slate-600 font-medium mt-2">
                    Manage your preferences and account settings to customize your learning experience.
                </p>
            </div>

            <div className="grid gap-6">
                {SETTINGS_OPTIONS.map((option) => (
                    <Link key={option.href} href={option.href}>
                        <Card className="hover:border-indigo-200 transition-all hover:shadow-lg group cursor-pointer overflow-hidden border-slate-100">
                            <CardHeader className="flex flex-row items-center gap-6 p-6">
                                <div className={`w-14 h-14 ${option.bgColor} rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110`}>
                                    <option.icon className={`w-7 h-7 ${option.color}`} aria-hidden="true" />
                                </div>
                                <div className="flex-1">
                                    <CardTitle className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                                        {option.title}
                                    </CardTitle>
                                    <CardDescription className="text-slate-600 font-medium text-sm mt-1">
                                        {option.description}
                                    </CardDescription>
                                </div>
                                <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" aria-hidden="true" />
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* Support/Footer Section */}
            <div className="mt-12 p-8 rounded-[2rem] bg-slate-900 text-white relative overflow-hidden">
                <div className="relative z-10">
                    <h2 className="text-xl font-black uppercase tracking-widest italic">Need help?</h2>
                    <p className="text-slate-400 mt-2 font-medium max-w-lg">
                        If you're having trouble with your account or settings, our support team is here to help you on your educational journey.
                    </p>
                    <button className="mt-6 px-6 py-3 bg-white text-slate-900 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-slate-100 transition-colors">
                        Contact Support
                    </button>
                </div>
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl" />
            </div>
        </div>
    )
}
