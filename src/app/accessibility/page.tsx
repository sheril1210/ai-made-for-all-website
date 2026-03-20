'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle2, 
  Info, 
  Mail, 
  Settings, 
  FileText, 
  Check, 
  ExternalLink,
  ChevronRight,
  Monitor,
  Smartphone,
  Accessibility
} from 'lucide-react';

/**
 * Accessibility Statement Page (Story 10.11)
 * Public statement of accessibility commitment and compliance
 */
export default function AccessibilityStatementPage() {
  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="container mx-auto p-6 max-w-5xl py-12">
        <header className="mb-10 text-center">
          <Badge variant="outline" className="mb-4 px-3 py-1 text-primary-foreground bg-primary/10 border-primary/20">
            Digital Accessibility
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
            Accessibility Statement
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            AI Made For All is committed to ensuring digital accessibility for everyone. 
            We believe education should have no barriers.
          </p>
          <p className="text-sm text-muted-foreground mt-4 italic">
            Last Updated: January 15, 2026
          </p>
        </header>

        <div className="grid gap-8">
          {/* Section 1: Commitment */}
          <Card className="border-none shadow-md overflow-hidden transition-all hover:shadow-lg">
            <div className="h-2 bg-primary"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Accessibility className="w-6 h-6 text-primary" aria-hidden="true" />
                Our Commitment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed text-slate-700">
                AI Made For All is committed to ensuring digital accessibility for all users, including those with 
                disabilities. We strive to meet <span className="font-semibold text-primary">WCAG 2.1 Level AA</span> standards 
                and continuously work to improve the accessibility of our platform.
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Section 2: Conformance Status */}
            <Card className="border-none shadow-md overflow-hidden transition-all hover:shadow-lg">
              <div className="h-2 bg-indigo-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <FileText className="w-5 h-5 text-indigo-500" aria-hidden="true" />
                  Conformance Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Status</span>
                    <Badge variant="default" className="bg-amber-500 hover:bg-amber-600">Partially Conformant</Badge>
                  </div>
                  <p className="text-sm text-balance">
                    This platform is <span className="font-medium italic">Partially Conformant</span> with WCAG 2.1 Level AA.
                  </p>
                </div>
                <div className="pt-4 border-t space-y-2">
                  <p className="text-sm flex justify-between">
                    <span className="text-slate-500">Standards:</span>
                    <span className="font-medium">WCAG 2.1 Level AA</span>
                  </p>
                  <p className="text-sm flex justify-between">
                    <span className="text-slate-500">Last Audit:</span>
                    <span className="font-medium">January 15, 2026</span>
                  </p>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 pt-6">
                <Button variant="outline" className="w-full gap-2 group" size="sm">
                  <ExternalLink className="w-4 h-4" /> View Detailed Audit Report
                </Button>
              </CardFooter>
            </Card>

            {/* Section 6: Third-Party Content */}
            <Card className="border-none shadow-md overflow-hidden transition-all hover:shadow-lg">
              <div className="h-2 bg-slate-400"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Info className="w-5 h-5 text-slate-500" aria-hidden="true" />
                  Third-Party Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-slate-600">
                  Some content (e.g., embedded videos, third-party integrations) may not be fully under our control. 
                  We work proactively with vendors to ensure accessibility compliance and seek alternatives when available.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Section 3: Accessible Features */}
          <Card className="border-none shadow-md overflow-hidden transition-all hover:shadow-lg">
            <div className="h-2 bg-green-500"></div>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <CheckCircle2 className="w-6 h-6 text-green-500" aria-hidden="true" />
                Accessible Features
              </CardTitle>
              <Link href="/settings/accessibility">
                <Button size="sm" variant="ghost" className="text-primary hover:text-primary hover:bg-primary/5 gap-1">
                  <Settings className="w-4 h-4" /> Adjust Settings
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2" role="list">
                {[
                  { title: "Keyboard Navigation", desc: "Full keyboard support for all interactions" },
                  { title: "Screen Reader Support", desc: "Tested with NVDA, JAWS, and VoiceOver" },
                  { title: "Video Captions", desc: "Captions and transcripts for all video content" },
                  { title: "High Contrast Mode", desc: "Enhanced visibility options for low-vision" },
                  { title: "Dyslexia-Friendly", desc: "Alternative font options and formatting" },
                  { title: "Touch Target Sizing", desc: "Minimum 44x44px targets for mobiles" },
                  { title: "Reduced Motion", desc: "Respects OS-level motion preferences" },
                  { title: "Form Accessibility", desc: "Clear labels and accessible error handling" }
                ].map((feature, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/30" role="listitem">
                    <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 leading-tight mb-1">{feature.title}</h3>
                      <p className="text-xs text-muted-foreground leading-normal">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Link href="/settings/accessibility" className="w-full">
                <Button className="w-full py-6 text-lg font-semibold gap-2 shadow-sm">
                  <Accessibility className="w-5 h-5" /> Open Accessibility Settings
                </Button>
              </Link>
            </CardFooter>
          </Card>

          {/* Section 4: Known Issues */}
          <Card className="border-none shadow-md overflow-hidden bg-amber-50/30 border-amber-100">
            <div className="h-2 bg-amber-400"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl text-amber-900">
                <Info className="w-6 h-6 text-amber-500" aria-hidden="true" />
                Known Issues
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-amber-800 font-medium">
                We are actively working to improve platform accessibility. Current limitations include:
              </p>
              
              <div className="grid gap-4">
                <Alert className="bg-white/80 border-amber-200">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <AlertTitle className="text-lg font-bold text-slate-900 flex items-center justify-between">
                        Video Player Caption Customization
                        <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200 uppercase text-[10px]">Improvement Planned</Badge>
                      </AlertTitle>
                      <AlertDescription className="mt-2 space-y-4">
                        <p className="text-slate-600">
                          Currently, the options for customizing caption font size and color within the player are limited.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-4 pt-2 text-sm border-t border-amber-100 mt-2 pt-2">
                          <div>
                            <p className="text-slate-500 font-medium uppercase text-[10px]">Workaround</p>
                            <p className="text-slate-700">Use browser or operating system-level caption styling settings.</p>
                          </div>
                          <div>
                            <p className="text-slate-500 font-medium uppercase text-[10px]">Expected Resolution</p>
                            <p className="text-slate-700">Q2 2026</p>
                          </div>
                        </div>
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>

                <Alert className="bg-white/80 border-amber-200">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <AlertTitle className="text-lg font-bold text-slate-900 flex items-center justify-between">
                        Third-Party Content Accessibility
                        <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200 uppercase text-[10px]">Ongoing</Badge>
                      </AlertTitle>
                      <AlertDescription className="mt-2 space-y-4">
                        <p className="text-slate-600">
                          Certain embedded external tools may contain accessibility gaps that are outside of our immediate control.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-4 pt-2 text-sm border-t border-amber-100 mt-2 pt-2">
                          <div>
                            <p className="text-slate-500 font-medium uppercase text-[10px]">Workaround</p>
                            <p className="text-slate-700">Contact us for alternative access to material if you encounter issues.</p>
                          </div>
                          <div>
                            <p className="text-slate-500 font-medium uppercase text-[10px]">Expected Resolution</p>
                            <p className="text-slate-700">Ongoing vendor collaboration</p>
                          </div>
                        </div>
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Section 5: Feedback & Support */}
          <Card className="border-none shadow-md overflow-hidden bg-primary/5 border-primary/10">
            <div className="h-2 bg-primary"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Mail className="w-6 h-6 text-primary" aria-hidden="true" />
                Feedback & Support
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-slate-700 text-lg">
                We welcome feedback on the accessibility of this platform. If you encounter any accessibility barriers, 
                please let us know.
              </p>
              
              <div className="grid md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-8 h-8 rounded-lg bg-white border flex items-center justify-center shadow-sm">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 leading-tight">Email Support</p>
                      <a href="mailto:accessibility@ai-made-for-all.com" className="text-primary hover:underline font-medium">
                        accessibility@ai-made-for-all.com
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-8 h-8 rounded-lg bg-white border flex items-center justify-center shadow-sm text-green-600 font-bold">
                      <span className="text-xs">2d</span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 leading-tight">Response Time</p>
                      <p className="text-sm text-muted-foreground">We aim to respond within 2 business days.</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center">
                  <p className="text-sm font-medium mb-4">Encountered an issue? Use our form:</p>
                  <Link href="/contact?subject=accessibility" className="w-full">
                    <Button variant="default" className="w-full gap-2 group">
                      Report Accessibility Issue 
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 7: Testing & Compatibility */}
          <Card className="border-none shadow-md overflow-hidden transition-all hover:shadow-lg">
            <div className="h-2 bg-slate-900"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl text-slate-900">
                <Monitor className="w-6 h-6 text-slate-700" aria-hidden="true" />
                Testing & Compatibility
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <Monitor className="w-4 h-4 text-primary" /> Browser Support
                    </div>
                    <Link href="/docs/browser-support" className="text-[10px] text-primary hover:underline flex items-center gap-1">
                      Full Matrix <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                  <ul className="space-y-2 text-slate-600" role="list">
                    {['Chrome ≥ 100', 'Edge ≥ 100', 'Safari ≥ 14', 'Firefox ≥ 100'].map(b => (
                      <li key={b} className="text-sm flex items-center gap-2" role="listitem">
                        <Check className="w-3 h-3 text-green-500" /> {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Accessibility className="w-4 h-4 text-primary" /> Screen Readers tested
                  </div>
                  <ul className="space-y-2 text-slate-600" role="list">
                    {['NVDA (Windows)', 'JAWS (Windows)', 'VoiceOver (macOS/iOS)'].map(r => (
                      <li key={r} className="text-sm flex items-center gap-2" role="listitem">
                        <Check className="w-3 h-3 text-green-500" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Smartphone className="w-4 h-4 text-primary" /> Mobile Support
                  </div>
                  <ul className="space-y-2 text-slate-600" role="list">
                    {['iOS ≥ 14', 'Android ≥ 10'].map(m => (
                      <li key={m} className="text-sm flex items-center gap-2" role="listitem">
                        <Check className="w-3 h-3 text-green-500" /> {m}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <footer className="mt-16 pt-8 border-t text-center space-y-4">
          <p className="text-sm text-balance">
            AI Made For All uses automated and manual testing to ensure accessibility. 
            If you have questions about our accessibility efforts, please reach out to our dedicated team.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/" className="text-xs text-primary underline hover:no-underline">Home</Link>
            <Link href="/courses" className="text-xs text-primary underline hover:no-underline">Courses</Link>
            <Link href="/contact" className="text-xs text-primary underline hover:no-underline">Contact Support</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
