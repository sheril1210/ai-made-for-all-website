/**
 * AI Made For All - Home Page (Story 11.1 - Ultimate Performance)
 * Optimized for Lighthouse performance by lazy-loading all below-the-fold content.
 */

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { createServerComponentClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { Sparkles } from 'lucide-react'
import { Suspense, lazy } from 'react'
import dynamic from 'next/dynamic'

/**
 * Lazy-load components below the fold to minimize TBT during hydration.
 * 'ssr: true' is kept so that search engines still see the content, 
 * but the JS for hydration is split and deferred.
 */
const DynamicFeatures = dynamic(() => import('@/components/layout/HomeFeatures'), {
  ssr: true,
  loading: () => <div className="py-24 bg-white" />
})

const DynamicFooter = dynamic(() => import('@/components/layout/Footer').then(mod => mod.Footer), {
  ssr: true,
})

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
               Users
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
    <div className="flex items-center gap-6 opacity-30">
      <div className="h-4 w-16 bg-slate-100 rounded"></div>
      <div className="h-4 w-16 bg-slate-100 rounded"></div>
      <div className="h-10 w-24 bg-slate-100 rounded-lg"></div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col selection:bg-blue-100 selection:text-blue-600">
      {/* Navigation Header */}
      <header role="banner" className="border-b bg-white sticky top-0 z-50">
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
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full border border-blue-100">
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">AI Education for Everyone</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.9] uppercase italic grayscale hover:grayscale-0 transition-all duration-700">
                Learn AI at Your <br />
                <span className="text-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Own Pace</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
                Tailored, age-appropriate AI learning paths for students, teachers, parents, and professionals. 
                Begin your mastery today with the first progressive AI platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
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

        <DynamicFeatures />
      </main>

      <DynamicFooter />
    </div>
  )
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
    </svg>
  )
}
