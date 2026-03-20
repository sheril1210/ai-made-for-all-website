import React from 'react';
import Link from 'next/link';
import { Accessibility, Mail, Settings, Shield, Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer role="contentinfo" className="bg-slate-50 border-t py-12 px-6">
      <div className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-1 border-b md:border-none pb-8 md:pb-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              <span className="text-xl font-bold text-slate-900">AI Made for All</span>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              Making advanced AI education accessible, ethical, and safe for everyone—from students to professionals.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="p-2 bg-white border rounded-full text-slate-400 hover:text-primary hover:border-primary transition-all shadow-sm" aria-label="Github">
                <Github className="w-4 h-4" />
              </Link>
              <Link href="#" className="p-2 bg-white border rounded-full text-slate-400 hover:text-primary hover:border-primary transition-all shadow-sm" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </Link>
              <Link href="#" className="p-2 bg-white border rounded-full text-slate-400 hover:text-primary hover:border-primary transition-all shadow-sm" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-1">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
              Platform
            </h3>
            <ul className="space-y-3">
              <li><Link href="/courses" className="text-slate-600 hover:text-primary text-sm transition-colors">Browse Courses</Link></li>
              <li><Link href="/dashboard" className="text-slate-600 hover:text-primary text-sm transition-colors">Dashboard</Link></li>
              <li><Link href="/verify" className="text-slate-600 hover:text-primary text-sm transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          {/* Accessibility & Support */}
          <div className="md:col-span-1">
            <h3 className="font-bold text-slate-900 mb-6">Accessibility</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/accessibility" className="text-slate-600 hover:text-primary text-sm transition-colors flex items-center gap-2">
                  <Accessibility className="w-4 h-4" aria-hidden="true" /> Accessibility Statement
                </Link>
              </li>
              <li>
                <Link href="/settings/accessibility" className="text-slate-600 hover:text-primary text-sm transition-colors flex items-center gap-2">
                  <Settings className="w-4 h-4" aria-hidden="true" /> Accessibility Settings
                </Link>
              </li>
              <li>
                <Link href="/contact?subject=accessibility" className="text-slate-600 hover:text-primary text-sm transition-colors flex items-center gap-2">
                  <Mail className="w-4 h-4" aria-hidden="true" /> Report Accessibility Issue
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-1">
            <h3 className="font-bold text-slate-900 mb-6">Support</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-slate-600">
                <Mail className="w-4 h-4 mt-0.5 text-primary" />
                <span>support@ai-made-for-all.com</span>
              </li>
              <li>
                <Link href="/status" className="text-slate-600 hover:text-primary text-sm transition-colors flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  System Status
                </Link>
              </li>
              <li className="mt-6">
                <Link href="/contact">
                  <div className="p-4 bg-white border rounded-xl hover:shadow-md transition-shadow group cursor-pointer border-slate-200">
                    <p className="font-semibold text-slate-900 group-hover:text-primary transition-colors">Need help?</p>
                    <p className="text-xs text-slate-500 mt-1">Contact our friendly support team available 24/7.</p>
                  </div>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            &copy; {currentYear} AI Made for All. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
