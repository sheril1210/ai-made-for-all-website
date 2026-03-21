/**
 * AI Made For All - Home Page (Story 11.1 - Performance Optimized)
 * Optimized for Lighthouse performance by lazy-loading the auth-dependent header.
 */

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { createServerComponentClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { Shield, Sparkles, BookOpen, GraduationCap, Users } from 'lucide-react'
import { Footer } from '@/components/layout/Footer'
import { Suspense } from 'react'

/**
 * Auth-dependent navigation section
 * Suspended to prevent blocking initial LCP render of the page
 */
async function AuthNav() {
  const supabase = createServerComponentClient(cookies())
  const { data: { session } } = await supabase.auth.getSession()

  let isAdmin = false
  if (session) {
    const { data: roleData } = await supabase
      .from('profile_roles')
      .select('roles!inner(name)')
      .eq('user_id', session.user.id)
      .in('roles.name', ['admin'])
      .is('deleted_at', null)

    isAdmin = !!(roleData && roleData.length > 0)
  }

  return (
    <nav role="navigation" aria-label="Main navigation" className="flex items-center gap-6">
      {isAdmin && (
        <>
          <Link href="/admin/users" className="hidden lg:block">
            <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold gap-2 h-10 px-3">
              <Shield className="w-4 h-4" /> Users
            </Button>
          </Link>
          <Link href="/admin/courses" className="hidden lg:block">
            <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold h-10 px-3">
              Courses
            </Button>
          </Link>
        </>
      )}
      <Link href="/courses" className="text-sm font-black uppercase tracking-widest text-slate-600 hover:text-blue-600 transition-colors">
        All Courses
      </Link>
      {session ? (
        <>
          <Link href="/dashboard" className="text-sm font-black uppercase tracking-widest text-slate-600 hover:text-blue-600 transition-colors">
            Dashboard
          </Link>
          <form action="/api/auth/signout" method="post">
            <Button variant="outline" size="sm" type="submit" className="font-black uppercase tracking-widest text-[10px] h-10 border-2 border-slate-200">Sign Out</Button>
          </form>
        </>
      ) : (
        <div className="flex items-center gap-3">
          <Link href="/login" data-testid="signin-link">
            <Button variant="ghost" size="sm" className="font-black uppercase tracking-widest text-[10px] h-10 text-slate-600">Login</Button>
          </Link>
          <Link href="/signup">
            <Button variant="default" size="sm" className="font-black uppercase tracking-widest text-[10px] h-10 bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 px-6">Get Started</Button>
          </Link>
        </div>
      )}
    </nav>
  )
}

function LoadingNavFallback() {
  return (
    <div className="flex items-center gap-6 animate-pulse opacity-50">
      <div className="h-4 w-16 bg-slate-200 rounded"></div>
      <div className="h-4 w-16 bg-slate-200 rounded"></div>
      <div className="h-10 w-24 bg-slate-200 rounded-lg"></div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col selection:bg-blue-100 selection:text-blue-600">
      {/* Navigation Header */}
      <header role="banner" className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-[1.2rem] flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3">
                <Sparkles className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">
                AI <span className="text-blue-600">Made</span> for All
              </div>
            </div>
            
            <div className="hidden md:block">
              <Suspense fallback={<LoadingNavFallback />}>
                <AuthNav />
              </Suspense>
            </div>

            <div className="md:hidden">
              <Link href="/courses">
                <Button variant="ghost" size="sm" className="font-black uppercase text-[10px]">Courses</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 overflow-x-hidden">
        <section className="relative pt-24 pb-32 md:pt-32 md:pb-48 bg-[#F8FAFF]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.08),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_40%)]" />
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100 animate-in fade-in slide-in-from-bottom-2 duration-700">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">AI Education for Everyone</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.9] uppercase italic animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                Learn AI at Your <br />
                <span className="text-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Own Pace</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                Tailored, age-appropriate AI learning paths for students, teachers, parents, and professionals. 
                Begin your mastery today with the first progressive AI platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                <Link href="/signup">
                  <Button size="lg" className="h-16 px-10 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/20 border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all">
                    Start Learning Free
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button size="lg" variant="outline" className="h-16 px-10 border-2 border-slate-200 hover:border-blue-600 hover:text-blue-600 bg-white font-black uppercase tracking-widest rounded-2xl transition-all">
                    Explore Courses
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid Section */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <FeatureCard 
                icon={<BookOpen className="w-6 h-6 text-blue-600" />}
                title="Browse Courses"
                desc="Explore our vast catalog of diverse AI topics from basic to advanced."
                href="/courses"
              />
              <FeatureCard 
                icon={<GraduationCap className="w-6 h-6 text-indigo-600" />}
                title="Learning Paths"
                desc="Step-by-step guidance tailored to your specific age and goals."
                href="/courses"
              />
              <FeatureCard 
                icon={<Users className="w-6 h-6 text-emerald-600" />}
                title="For Everyone"
                desc="Dedicated paths for students, teachers, parents, and professionals."
                href="/signup"
              />
              <FeatureCard 
                icon={<Shield className="w-6 h-6 text-blue-600" />}
                title="Verify Skills"
                desc="Validate your achievements with verifiable blockchain certificates."
                href="/verify"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

function FeatureCard({ icon, title, desc, href }: { icon: React.ReactNode, title: string, desc: string, href: string }) {
  return (
    <Link href={href} className="group p-8 bg-slate-50 rounded-[2rem] border border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300">
      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 group-hover:bg-blue-50 transition-all mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
    </Link>
  )
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
    </svg>
  )
}
