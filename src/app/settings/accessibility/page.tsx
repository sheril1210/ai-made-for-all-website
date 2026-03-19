'use client';

// Prevent static generation - requires AccessibilityProvider
export const dynamic = 'force-dynamic';

import React from 'react';
import { useAccessibility, AccessibilitySettings } from '@/contexts/AccessibilityContext';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Info, RotateCcw, Save, Type, Layout, Palette, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

/**
 * Accessibility Settings Page
 * Stories 10.5, 10.6, 10.8 - User-configurable accessibility preferences
 */
export default function AccessibilitySettingsPage() {
  const { settings, updateSettings, resetSettings } = useAccessibility();

  const handleToggle = (key: keyof AccessibilitySettings, value: boolean) => {
    updateSettings({ [key]: value });
  };

  const handleSelect = (key: keyof AccessibilitySettings, value: string) => {
    updateSettings({ [key]: value });
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl space-y-8">
      <div className="flex flex-col gap-4">
        <Link 
          href="/settings" 
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Settings
        </Link>
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight">Accessibility Settings</h1>
          <p className="text-xl text-muted-foreground">
            Customize your experience to make the platform more accessible and comfortable for you.
          </p>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Reading Mode Preferences (Story 10.5) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Type className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Reading Mode Preferences</h2>
          </div>
          <div className="flex items-center gap-2 bg-primary/10 p-2 px-4 rounded-full border border-primary/20">
            <Label htmlFor="dyslexia-mode" className="font-bold text-sm cursor-pointer">
              Dyslexia-Friendly Mode
            </Label>
            <Switch
              id="dyslexia-mode"
              checked={settings.dyslexiaMode}
              onCheckedChange={(checked) => {
                updateSettings({
                  dyslexiaMode: checked,
                  dyslexiaFont: checked,
                  increasedLetterSpacing: checked,
                  increasedLineHeight: checked,
                  reducedLineLength: checked,
                  backgroundColor: checked ? 'cream' : 'white'
                });
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="shadow-md hover:shadow-lg transition-shadow border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="w-5 h-5 text-accent" />
                Typography
              </CardTitle>
              <CardDescription>
                Adjust fonts and spacing for better readability
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="dyslexia-font" className="flex flex-col gap-1 cursor-pointer">
                  <span>Enable Dyslexia-Friendly Font</span>
                  <span className="font-normal text-xs text-muted-foreground">Uses Atkinson Hyperlegible font</span>
                </Label>
                <Switch
                  id="dyslexia-font"
                  checked={settings.dyslexiaFont}
                  onCheckedChange={(checked) => handleToggle('dyslexiaFont', checked)}
                />
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="letter-spacing" className="flex flex-col gap-1 cursor-pointer">
                  <span>Increase Letter Spacing</span>
                  <span className="font-normal text-xs text-muted-foreground">Wide spacing between characters</span>
                </Label>
                <Switch
                  id="letter-spacing"
                  checked={settings.increasedLetterSpacing}
                  onCheckedChange={(checked) => handleToggle('increasedLetterSpacing', checked)}
                />
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="line-height" className="flex flex-col gap-1 cursor-pointer">
                  <span>Increase Line Height</span>
                  <span className="font-normal text-xs text-muted-foreground">Expanded vertical spacing (1.8x)</span>
                </Label>
                <Switch
                  id="line-height"
                  checked={settings.increasedLineHeight}
                  onCheckedChange={(checked) => handleToggle('increasedLineHeight', checked)}
                />
              </div>

              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="line-length" className="flex flex-col gap-1 cursor-pointer">
                  <span>Reduce Line Length</span>
                  <span className="font-normal text-xs text-muted-foreground">Caps text width at 70 characters</span>
                </Label>
                <Switch
                  id="line-length"
                  checked={settings.reducedLineLength}
                  onCheckedChange={(checked) => handleToggle('reducedLineLength', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md hover:shadow-lg transition-shadow border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-accent" />
                Background Color
              </CardTitle>
              <CardDescription>
                Choose a background tint that reduces visual strain
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                defaultValue={settings.backgroundColor}
                value={settings.backgroundColor}
                onValueChange={(val) => handleSelect('backgroundColor', val)}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="white" id="bg-white" />
                  <Label htmlFor="bg-white" className="flex flex-col cursor-pointer flex-1">
                    <span className="font-semibold">White</span>
                    <span className="text-xs text-muted-foreground font-normal">Clean, standard background</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 rounded-lg border p-3 bg-cream/30 hover:bg-cream/50 transition-colors border-[#FFFEF0]/50">
                  <RadioGroupItem value="cream" id="bg-cream" />
                  <Label htmlFor="bg-cream" className="flex flex-col cursor-pointer flex-1 text-[#333]">
                    <span className="font-semibold">Cream</span>
                    <span className="text-xs text-[#666] font-normal">Reduces glare, softer on eyes</span>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 rounded-lg border p-3 bg-blue-50/50 hover:bg-blue-100 transition-colors border-[#E6F2FF]/50">
                  <RadioGroupItem value="lightBlue" id="bg-blue" />
                  <Label htmlFor="bg-blue" className="flex flex-col cursor-pointer flex-1 text-[#1a1a1a]">
                    <span className="font-semibold">Light Blue</span>
                    <span className="text-xs text-[#555] font-normal">Calming, reduces visual stress</span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>

        {/* Live Preview (UXR23) */}
        <Card className="border-primary/20 bg-muted/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Info className="w-4 h-4" />
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className={cn(
                "p-6 rounded-md border shadow-inner min-h-[150px] transition-all duration-300",
                settings.dyslexiaFont && "dyslexia-mode",
                (settings.increasedLetterSpacing || settings.increasedLineHeight) && "dyslexia-spacing",
                settings.reducedLineLength && "dyslexia-line-length",
                settings.backgroundColor === 'cream' && "bg-[#FFFEF0] text-[#333] border-[#EEE]",
                settings.backgroundColor === 'lightBlue' && "bg-[#E6F2FF] text-[#1a1a1a] border-[#D0E0FF]",
                settings.backgroundColor === 'white' && "bg-white text-black border-border"
              )}
            >
              <h3 className="text-lg font-bold mb-2">Neural Networks Learning</h3>
              <p>
                Neural networks learn from data by adjusting their internal weights. This process, known as backpropagation, 
                minimizes the error between the network's predictions and the actual values. Through repeated training 
                on thousands of examples, the network develops complex patterns and hierarchies of information.
              </p>
              <div className="mt-4 font-mono text-xs opacity-60">
                Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* High Contrast & Motion (Story 10.6 & 10.8) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Color & Contrast</CardTitle>
            <CardDescription>WCAG 2.1 AA Compliance tools</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="high-contrast">Enable High Contrast Mode</Label>
              <Switch
                id="high-contrast"
                checked={settings.highContrastMode}
                onCheckedChange={(checked) => handleToggle('highContrastMode', checked)}
              />
            </div>
            <div className="bg-muted p-2 rounded text-xs space-y-1">
              <div className="flex justify-between"><span>Pass Blue (7.5:1)</span> <span className="text-green-600 font-bold">AA</span></div>
              <div className="flex justify-between"><span>Pass Text (16.5:1)</span> <span className="text-green-600 font-bold">AAA</span></div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Motion</CardTitle>
            <CardDescription>Reduce motion and animations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Label htmlFor="reduce-motion">Reduce Global Motion</Label>
              <Switch
                id="reduce-motion"
                checked={settings.reducedMotion}
                onCheckedChange={(checked) => handleToggle('reducedMotion', checked)}
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Video Captions (Story 10.4) - Kept but simplified UI */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Video Content Preferences</CardTitle>
          <CardDescription>Configure how video captions are displayed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <Label htmlFor="captions-enabled">Enable Captions by Default</Label>
            <Switch
              id="captions-enabled"
              checked={settings.captionsEnabled}
              onCheckedChange={(checked) => handleToggle('captionsEnabled', checked)}
            />
          </div>

          {settings.captionsEnabled && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Size</Label>
                <Select value={settings.captionFontSize} onValueChange={(v) => handleSelect('captionFontSize', v)}>
                  <SelectTrigger><SelectValue placeholder="Size" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Select value={settings.captionTextColor} onValueChange={(v) => handleSelect('captionTextColor', v)}>
                  <SelectTrigger><SelectValue placeholder="Color" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="white">White</SelectItem>
                    <SelectItem value="yellow">Yellow</SelectItem>
                    <SelectItem value="black">Black</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Global Actions */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button 
          variant="outline" 
          onClick={resetSettings}
          className="gap-2 border-destructive text-destructive hover:bg-destructive/10"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to Defaults
        </Button>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted p-2 px-4 rounded-full">
          <Save className="w-4 h-4" />
          Settings apply and save automatically
        </div>
      </div>
    </div>
  );
}
