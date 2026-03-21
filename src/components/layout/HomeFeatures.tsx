import React from 'react'
import Link from 'next/link'
import { BookOpen, GraduationCap, Users, Shield } from 'lucide-react'

export default function HomeFeatures() {
  return (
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
