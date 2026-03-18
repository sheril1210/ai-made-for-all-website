/**
 * AI Made For All - Home Page
 * Force deployment trigger: 2026-01-10
 */

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { createServerComponentClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { Shield } from 'lucide-react'

export default async function Home() {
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
    <div className="flex min-h-screen flex-col">
      {/* Navigation Header */}
      <header role="banner" className="border-b bg-white sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-neutral-900">AI Made for All</h1>
            </div>
            <nav role="navigation" aria-label="Main navigation" className="hidden md:flex items-center gap-6">
              {isAdmin && (
                <>
                  <Link href="/admin/users">
                    <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold gap-2">
                      <Shield className="w-4 h-4" aria-hidden="true" /> Admin Users
                    </Button>
                  </Link>
                  <Link href="/admin/courses">
                    <Button variant="ghost" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold gap-2">
                      Courses
                    </Button>
                  </Link>
                </>
              )}
              <Link href="/courses" data-testid="courses-link" className="text-sm font-medium text-neutral-700 hover:text-blue-600 transition-colors">
                Courses
              </Link>
              {session ? (
                <>
                  <Link href="/dashboard" className="text-sm font-medium text-neutral-700 hover:text-blue-600 transition-colors">
                    Dashboard
                  </Link>
                  <form action="/api/auth/signout" method="post">
                    <Button variant="outline" size="sm" type="submit">Sign Out</Button>
                  </form>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <Link href="/login" data-testid="signin-link">
                    <Button variant="ghost" size="sm" className="text-neutral-700 hover:text-blue-600">Login</Button>
                  </Link>
                  <Link href="/signup">
                    <Button variant="default" size="sm">Get Started Free</Button>
                  </Link>
                </div>
              )}
            </nav>
            <div className="md:hidden flex items-center gap-2">
              <Link href="/courses">
                <Button variant="ghost" size="sm" className="text-neutral-700">Courses</Button>
              </Link>
              {isAdmin && (
                <>
                  <Link href="/admin/users">
                    <Button variant="ghost" size="sm" className="text-indigo-600 font-bold p-2" title="Users">
                      <Shield className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link href="/admin/courses">
                    <Button variant="ghost" size="sm" className="text-indigo-600 font-bold p-2" title="Courses">
                      <span className="text-xs">📚</span>
                    </Button>
                  </Link>
                </>
              )}
              {session ? (
                <Link href="/dashboard">
                  <Button variant="outline" size="sm">Dashboard</Button>
                </Link>
              ) : (
                <Link href="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="main-content" className="flex-1">
        <section className="bg-gradient-to-br from-blue-600 to-green-600 text-white">
          <div className="container mx-auto px-6 py-24">
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-sm uppercase tracking-wider mb-4 opacity-90">AI Education for Everyone</p>
              <h2 className="text-5xl md:text-6xl font-bold mb-6">
                Learn AI at Your Own Pace,
                <br />
                No Matter Your Age or Experience
              </h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Age-appropriate AI courses for students, teachers, parents, and professionals.
                Start your AI journey today with progressive learning paths.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href={session ? "/dashboard" : "/signup"}>
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-neutral-100 font-bold">
                    {session ? "View Dashboard" : "Start Learning Free"}
                  </Button>
                </Link>
                {!session && (
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="border-white text-blue-600 bg-white/10 hover:bg-white font-bold transition-colors">
                      Login
                    </Button>
                  </Link>
                )}
                <Link href="/courses">
                  <Button size="lg" variant="outline" className={`border-white text-blue-600 bg-white/10 hover:bg-white font-bold transition-colors ${session ? '' : 'sm:hidden md:flex'}`}>
                    Explore Courses
                  </Button>
                </Link>
              </div>
              <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm opacity-80">
                <div>
                  <span className="font-semibold">500+</span> Active Learners
                </div>
                <div>
                  <span className="font-semibold">50+</span> Courses
                </div>
                <div>
                  <span className="font-semibold">100%</span> Free
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Links Section */}
        <section className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link href="/courses" className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">Browse Courses</h3>
              <p className="text-neutral-700 text-sm">Explore our catalog of AI courses</p>
            </Link>
            <Link href={session ? "/dashboard" : "/login"} className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">{session ? "My Dashboard" : "Sign In"}</h3>
              <p className="text-neutral-700 text-sm">{session ? "Access your learning overview" : "Access your learning dashboard"}</p>
            </Link>
            <Link href={session ? "/my-learning" : "/signup"} className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">{session ? "Learning History" : "Get Started"}</h3>
              <p className="text-neutral-700 text-sm">{session ? "Track your progress and stats" : "Create your free account"}</p>
            </Link>
            <Link href="/verify" className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h2 className="font-semibold text-lg mb-2">Verify Certificate</h2>
              <p className="text-neutral-700 text-sm">Validate your learning achievements</p>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer role="contentinfo" className="bg-neutral-50 border-t py-12">
        <div className="container mx-auto px-6 text-center text-neutral-600">
          <p className="text-sm">&copy; {new Date().getFullYear()} AI Made for All. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
