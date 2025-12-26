import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation Header */}
      <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-neutral-900">AI Made for All</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/courses" className="text-sm font-medium text-neutral-600 hover:text-blue-600 transition-colors">
                Courses
              </Link>
              <Link href="/login" className="text-sm font-medium text-neutral-600 hover:text-blue-600 transition-colors">
                Sign In
              </Link>
              <Link href="/signup">
                <Button variant="default" size="sm">Get Started Free</Button>
              </Link>
            </nav>
            <div className="md:hidden">
              <Link href="/login">
                <Button variant="outline" size="sm">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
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
                <Link href="/signup">
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-neutral-100">
                    Start Learning Free
                  </Button>
                </Link>
                <Link href="/courses">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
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
              <p className="text-neutral-600 text-sm">Explore our catalog of AI courses</p>
            </Link>
            <Link href="/login" className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">Sign In</h3>
              <p className="text-neutral-600 text-sm">Access your learning dashboard</p>
            </Link>
            <Link href="/signup" className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">Get Started</h3>
              <p className="text-neutral-600 text-sm">Create your free account</p>
            </Link>
            <Link href="/courses" className="p-6 border rounded-lg hover:shadow-lg transition-shadow">
              <h3 className="font-semibold text-lg mb-2">Learn More</h3>
              <p className="text-neutral-600 text-sm">Discover what we offer</p>
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
