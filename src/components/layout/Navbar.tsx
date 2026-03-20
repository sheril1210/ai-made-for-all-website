'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, User, LogOut, Settings, ChevronDown, Award, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { useFocusManagement, useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useRef } from 'react';

export function Navbar() {
    const supabase = createClient();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const mobileMenuRef = useRef<HTMLDivElement>(null);

    // Trap focus in mobile menu when open
    useFocusManagement(mobileMenuRef, isMobileMenuOpen);

    // Handle Escape to close mobile menu
    useKeyboardNavigation({
        onEscape: () => setIsMobileMenuOpen(false),
        enabled: isMobileMenuOpen
    });

    useEffect(() => {
        async function getProfile() {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('full_name, avatar_url')
                    .eq('id', session.user.id)
                    .single();

                const { data: role } = await supabase.rpc('get_primary_role', { p_user_id: session.user.id });

                setProfile({
                    name: profileData?.full_name || session.user.email?.split('@')[0],
                    avatarUrl: profileData?.avatar_url,
                    role: role || 'User'
                });
            }
            setLoading(false);
        }
        getProfile();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    return (
        <header role="banner" className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
                {/* Logo Section */}
                <Link 
                    href="/dashboard" 
                    className="flex items-center gap-3 group transition-transform hover:scale-[1.02]"
                    aria-label="AI MADE FOR ALL - Home"
                >
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                        <Shield className="w-6 h-6 text-white" aria-hidden="true" />
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-xl font-black text-slate-900 tracking-tight leading-none">AI MADE FOR ALL</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Education Journey</p>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav role="navigation" aria-label="Main navigation" className="hidden md:flex items-center gap-8 px-8 py-2 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <Link href="/dashboard" className="text-sm font-black text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-widest">Dashboard</Link>
                    <Link href="/courses" className="text-sm font-black text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-widest">Courses</Link>
                    <Link href="/my-learning" className="text-sm font-black text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-widest">My Learning</Link>
                    {profile?.role?.toLowerCase() === 'professional' && (
                        <Link href="/my-learning/analytics" className="text-sm font-black text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest">My Development</Link>
                    )}
                    {profile?.role === 'admin' && (
                        <Link href="/admin/courses" className="text-sm font-black text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest border-l border-slate-200 pl-8">Admin Panel</Link>
                    )}
                    {profile?.role === 'teacher' && (
                        <Link href="/teacher/dashboard" className="text-sm font-black text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest border-l border-slate-200 pl-8">Teacher Panel</Link>
                    )}
                </nav>

                {/* User Section */}
                <div className="flex items-center gap-4">
                    <NotificationBell />

                    <div className="h-8 w-px bg-slate-100 hidden sm:block" />

                    {loading ? (
                        <div className="w-32 h-10 bg-slate-50 animate-pulse rounded-xl" />
                    ) : profile ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                        <button 
                                    className="flex items-center gap-3 p-1 pr-3 hover:bg-slate-50 rounded-2xl transition-all group border border-transparent hover:border-slate-100 outline-none"
                                    aria-label="User profile and account settings"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-95 shadow-sm relative">
                                        {profile.avatarUrl ? (
                                            <Image 
                                                src={profile.avatarUrl} 
                                                alt={`${profile.name}'s profile picture`} 
                                                fill
                                                className="object-cover" 
                                            />
                                        ) : (
                                            <User className="w-5 h-5 text-indigo-500" aria-hidden="true" />
                                        )}
                                    </div>
                                    <div className="hidden sm:block text-left">
                                        <p className="text-xs font-black text-slate-900 leading-none">{profile.name}</p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="text-[9px] font-black text-indigo-700 uppercase tracking-tighter bg-indigo-50 px-1.5 py-0.5 rounded-md">
                                                {profile.role}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-y-0.5 hidden sm:block" aria-hidden="true" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/profile" className="cursor-pointer w-full flex items-center">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>
                                {profile?.role?.toLowerCase() === 'professional' && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/my-learning/analytics" className="cursor-pointer w-full flex items-center">
                                            <Shield className="mr-2 h-4 w-4" />
                                            <span>My Development</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem asChild>
                                    <Link href="/my-learning/certificates" className="cursor-pointer w-full flex items-center">
                                        <Award className="mr-2 h-4 w-4" />
                                        <span>My Certificates</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/settings" className="cursor-pointer w-full flex items-center">
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </Link>
                                </DropdownMenuItem>
                                {profile.role === 'admin' && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/admin/courses" className="cursor-pointer w-full flex items-center">
                                            <Shield className="mr-2 h-4 w-4" />
                                            <span>Admin Panel</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                {profile.role === 'teacher' && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/teacher/dashboard" className="cursor-pointer w-full flex items-center">
                                            <Shield className="mr-2 h-4 w-4" />
                                            <span>Teacher Panel</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 w-full flex items-center">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Link href="/login">
                            <Button className="rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold">Sign In</Button>
                        </Link>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden h-11 w-11 flex items-center justify-center text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label={isMobileMenuOpen ? "Close main menu" : "Open main menu"}
                    >
                        {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Overlay */}
            {isMobileMenuOpen && (
                <div 
                    ref={mobileMenuRef}
                    className="md:hidden fixed inset-0 z-40 bg-white/95 backdrop-blur-xl animate-in fade-in slide-in-from-top duration-300"
                >
                    <div className="flex flex-col gap-6 p-8 pt-24 h-full">
                        <Link
                            href="/dashboard"
                            className="text-2xl font-black text-slate-900 uppercase tracking-widest hover:text-indigo-600 transition-colors py-2"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/courses"
                            className="text-2xl font-black text-slate-900 uppercase tracking-widest hover:text-indigo-600 transition-colors py-2"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Courses
                        </Link>
                        <Link
                            href="/my-learning"
                            className="text-2xl font-black text-slate-900 uppercase tracking-widest hover:text-indigo-600 transition-colors py-2"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            My Learning
                        </Link>
                        {profile?.role?.toLowerCase() === 'professional' && (
                            <Link
                                href="/my-learning/analytics"
                                className="text-2xl font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                My Development
                            </Link>
                        )}
                        {profile?.role === 'admin' && (
                            <Link
                                href="/admin/courses"
                                className="text-2xl font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Admin Panel
                            </Link>
                        )}
                        {profile?.role === 'teacher' && (
                            <Link
                                href="/teacher/dashboard"
                                className="text-2xl font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Teacher Panel
                            </Link>
                        )}
                        <div className="mt-auto pt-8 border-t border-slate-100 flex flex-col gap-4">
                            <Link
                                href="/profile"
                                className="flex items-center gap-3 text-lg font-bold text-slate-600 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <User className="w-6 h-6" />
                                Profile
                            </Link>
                            <Link
                                href="/settings"
                                className="flex items-center gap-3 text-lg font-bold text-slate-600 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                <Settings className="w-6 h-6" />
                                Settings
                            </Link>
                            <button
                                onClick={() => {
                                    handleLogout();
                                    setIsMobileMenuOpen(false);
                                }}
                                className="flex items-center gap-3 text-lg font-bold text-rose-600 py-2"
                            >
                                <LogOut className="w-6 h-6" />
                                Log Out
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
