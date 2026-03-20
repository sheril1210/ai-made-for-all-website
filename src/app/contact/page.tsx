'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function ContactPage() {
  const searchParams = useSearchParams();
  const subjectParam = searchParams.get('subject');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    page: '',
    description: '',
    assistiveTech: '',
    browserOs: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState('');

  const isAccessibilityIssue = subjectParam === 'accessibility' || subjectParam === 'Accessibility Issue Report';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      const generatedId = `ACC-${new Date().getFullYear()}-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`;
      setReferenceId(generatedId);
      setIsSubmitted(true);
      setIsSubmitting(false);
    }, 1000);
  };

  if (isSubmitted) {
    return (
      <div className="container mx-auto p-6 max-w-2xl py-24">
        <Card className="border-green-100 bg-green-50/30">
          <CardHeader>
            <div className="flex items-center gap-3 text-green-700 mb-2">
              <CheckCircle2 className="w-8 h-8" />
              <CardTitle className="text-2xl">Issue Reported Successfully</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">
              Thank you for reporting this accessibility issue. 
              Our team will review it within 2 business days.
            </p>
            <div className="p-4 bg-white border rounded-lg shadow-sm">
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Reference ID</p>
              <p className="text-xl font-mono font-bold text-primary">{referenceId}</p>
            </div>
          </CardContent>
          <CardFooter>
            <Link href="/accessibility">
              <Button variant="outline" className="gap-2">
                <ChevronLeft className="w-4 h-4" /> Back to Statement
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-2xl py-12">
      <Link href="/accessibility" className="inline-flex items-center text-sm text-primary hover:underline mb-6 gap-1 group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Accessibility Statement
      </Link>
      
      <Card className="shadow-lg border-primary/10">
        <CardHeader className="border-b bg-muted/30">
          <CardTitle className="text-2xl">
            {isAccessibilityIssue ? 'Report Accessibility Issue' : 'Contact Us'}
          </CardTitle>
          <p className="text-muted-foreground mt-1">
            {isAccessibilityIssue 
              ? 'Found an accessibility barrier? We want to hear from you.' 
              : 'Have a question or feedback? We are here to help.'}
          </p>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 pt-6">
            {isAccessibilityIssue && (
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input 
                  id="subject" 
                  value="Accessibility Issue Report" 
                  disabled 
                  className="bg-muted font-medium" 
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Your Name (required) *</Label>
              <Input
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address (required) *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
              />
            </div>

            {isAccessibilityIssue ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="page">Page/Feature Affected (required) *</Label>
                  <Input
                    id="page"
                    name="page"
                    required
                    value={formData.page}
                    onChange={handleChange}
                    placeholder="e.g., Course Dashboard, Video Player, Assessment Page"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description of Issue (required) *</Label>
                  <Textarea
                    id="description"
                    name="description"
                    required
                    rows={5}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Please describe the accessibility barrier you encountered..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assistiveTech">Assistive Technology Used (optional)</Label>
                  <Input
                    id="assistiveTech"
                    name="assistiveTech"
                    value={formData.assistiveTech}
                    onChange={handleChange}
                    placeholder="e.g., NVDA, JAWS, VoiceOver, Dragon NaturallySpeaking"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="browserOs">Browser & Operating System (optional)</Label>
                  <Input
                    id="browserOs"
                    name="browserOs"
                    value={formData.browserOs}
                    onChange={handleChange}
                    placeholder="e.g., Chrome 120 on Windows 11"
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="description">Message (required) *</Label>
                <Textarea
                  id="description"
                  name="description"
                  required
                  rows={5}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="How can we help you?"
                />
              </div>
            )}
            
            <p className="text-sm text-muted-foreground italic">
              * Required fields
            </p>
          </CardContent>
          <CardFooter className="flex-col items-start gap-4 border-t pt-6">
            <div className="flex gap-3 w-full">
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </Button>
              <Link href="/accessibility" className="flex-1">
                <Button variant="outline" className="w-full">Cancel</Button>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground text-center w-full">
              We will respond within 2 business days.
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
