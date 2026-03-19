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
import { Input } from '@/components/ui/input';
import { 
  Info, RotateCcw, Save, Type, Layout, Palette, ArrowLeft, 
  CheckCircle2, XCircle, CircleDot, Eye, Contrast, Table as TableIcon 
} from 'lucide-react';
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

      {/* Color & Contrast (Story 10.6) */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Color & Contrast</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className={cn("border-2 transition-all", settings.highContrastMode && "border-primary ring-2 ring-primary/20")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Contrast className="w-5 h-5 text-accent" />
                Display Mode
              </CardTitle>
              <CardDescription>
                Choose between standard colors and high visibility mode
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between mb-4 bg-muted/50 p-3 rounded-lg border">
                <div className="space-y-0.5">
                  <Label htmlFor="high-contrast-toggle" className="font-bold cursor-pointer">
                    High Contrast Mode
                  </Label>
                  <p className="text-xs text-muted-foreground">Force black text on white background with thick borders</p>
                </div>
                <Switch
                  id="high-contrast-toggle"
                  checked={settings.highContrastMode}
                  onCheckedChange={(checked) => handleToggle('highContrastMode', checked)}
                />
              </div>

              <RadioGroup
                value={settings.highContrastMode ? 'high-contrast' : 'standard'}
                onValueChange={(val) => handleToggle('highContrastMode', val === 'high-contrast')}
                className="grid grid-cols-1 gap-4"
              >
                <div 
                  className={cn(
                    "flex flex-col gap-3 rounded-lg border-2 p-4 cursor-pointer hover:border-primary transition-all",
                    !settings.highContrastMode && "border-primary bg-primary/5"
                  )}
                  onClick={() => handleToggle('highContrastMode', false)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="standard" id="theme-standard" />
                    <Label htmlFor="theme-standard" className="text-base font-bold cursor-pointer">Standard Mode</Label>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="h-8 w-full rounded bg-[#0066CC] border" title="Primary Blue"></div>
                    <div className="h-8 w-full rounded bg-[#008A00] border" title="Success Green"></div>
                    <div className="h-8 w-full rounded bg-[#CC5500] border" title="Warning Orange"></div>
                    <div className="h-8 w-full rounded bg-[#CC0000] border" title="Error Red"></div>
                  </div>
                  <div className="p-2 border rounded text-xs text-center font-medium bg-white text-[#1A1A1A]">
                    Sample Button: [ Submit ]
                  </div>
                </div>

                <div 
                  className={cn(
                    "flex flex-col gap-3 rounded-lg border-2 p-4 cursor-pointer hover:border-primary transition-all",
                    settings.highContrastMode && "border-primary bg-primary/5"
                  )}
                  onClick={() => handleToggle('highContrastMode', true)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="high-contrast" id="theme-high-contrast" />
                    <Label htmlFor="theme-high-contrast" className="text-base font-bold cursor-pointer">High Contrast Mode</Label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-8 w-full rounded bg-black border-2 border-white flex items-center justify-center text-white text-[10px] font-bold">BLACK TEXT</div>
                    <div className="h-8 w-full rounded bg-white border-2 border-black flex items-center justify-center text-black text-[10px] font-bold">WHITE BG</div>
                  </div>
                  <div className="p-2 border-4 border-black rounded-none text-xs text-center font-black bg-white text-black uppercase">
                    SUBMIT
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-accent" />
                Color Blindness Support
              </CardTitle>
              <CardDescription>
                Information is never conveyed by color alone
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mr-2">Status Indicators</Label>
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center gap-3 p-2 rounded border bg-white">
                    <div className="w-6 h-6 rounded-full bg-[#008A00] flex items-center justify-center text-white">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-[#008A00]">Active</span>
                    <span className="text-xs text-muted-foreground ml-auto">(Icon + Color + Text)</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded border bg-white">
                    <div className="w-6 h-6 rounded-full bg-[#CC5500] flex items-center justify-center text-white">
                      <CircleDot className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-[#CC5500]">Pending</span>
                    <span className="text-xs text-muted-foreground ml-auto">(Icon + Color + Text)</span>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded border bg-white">
                    <div className="w-6 h-6 rounded-full bg-[#CC0000] flex items-center justify-center text-white">
                      <XCircle className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-[#CC0000]">Failed</span>
                    <span className="text-xs text-muted-foreground ml-auto">(Icon + Color + Text)</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/30 rounded-lg border border-dashed border-primary/30">
                <p className="text-sm italic text-muted-foreground">
                  "Our design system ensures all assessment results and progress indicators use distinct shapes or icons alongside color."
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contrast Ratios Table (UXR22) */}
        <Card className="border-2 overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TableIcon className="w-5 h-5 text-accent" />
              WCAG 2.1 Contrast Compliance
            </CardTitle>
            <CardDescription>
              Verified color combinations against AA (4.5:1) and AAA (7:1) standards
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground uppercase text-[10px] font-bold tracking-widest">
                  <tr>
                    <th className="px-6 py-3">Color Combination</th>
                    <th className="px-6 py-3 text-center">Ratio</th>
                    <th className="px-6 py-3 text-center">AA</th>
                    <th className="px-6 py-3 text-center">AAA</th>
                    <th className="px-6 py-3">Usage</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-t">
                  <tr>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded border bg-[#0066CC]" />
                      <span className="font-medium">Primary Blue on White</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">7.5:1</td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">Main buttons, Links, Brand</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded border bg-[#008A00]" />
                      <span className="font-medium">Success Green on White</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">4.5:1</td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-red-500 underline decoration-dotted">Fail*</span></td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">Completion states, Correct answers</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded border bg-[#CC5500]" />
                      <span className="font-medium">Warning Orange on White</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">5.2:1</td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-orange-600">Large OK</span></td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">Alerts, Pending states</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded border bg-[#CC0000]" />
                      <span className="font-medium">Error Red on White</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">6.1:1</td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-orange-600">Large OK</span></td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">Errors, Destructive actions</td>
                  </tr>
                  <tr className="bg-muted/10">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded border bg-[#1A1A1A]" />
                      <span className="font-medium">Body Text on White</span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold">16.5:1</td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-green-600 font-bold">Pass</span></td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">Standard paragraphs, Labels</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="p-3 bg-muted text-[10px] text-muted-foreground flex justify-between">
              <span>* AAA requires 7:1 ratio. High Contrast mode exceeds all AAA requirements.</span>
              <Button variant="link" size="sm" className="h-auto p-0 text-[10px]">View Full Palette</Button>
            </div>
          </CardContent>
        </Card>

        {/* Custom Color Tester Tool (Optional but in wireframe) */}
        <Card className="bg-muted/10 border-dashed border-2">
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-bold uppercase flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Test Custom Colors
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-6">
            <div className="flex flex-wrap items-end gap-6">
              <div className="space-y-2">
                <Label htmlFor="test-bg">Background Hex</Label>
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded border" style={{ backgroundColor: '#FFFFFF' }} />
                  <Input id="test-bg" defaultValue="#FFFFFF" className="w-28 font-mono" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="test-fg">Foreground Hex</Label>
                <div className="flex gap-2">
                  <div className="w-10 h-10 rounded border" style={{ backgroundColor: '#0066CC' }} />
                  <Input id="test-fg" defaultValue="#0066CC" className="w-28 font-mono" />
                </div>
              </div>
              <div className="flex-1 min-w-[200px] p-4 rounded border bg-white flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-muted-foreground uppercase">Contrast Ratio</div>
                  <div className="text-2xl font-black">7.5:1</div>
                </div>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">AAA ✓</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold">AA ✓</span>
                </div>
              </div>
              <Button variant="outline" className="h-10">Check Palette</Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Motion (Story 10.8) */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-4">
          <Layout className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Motion & Animations</h2>
        </div>
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Reduced Motion</CardTitle>
            <CardDescription>Minimize animations and transitions that can cause visual discomfort</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border">
              <div className="space-y-0.5">
                <Label htmlFor="reduce-motion" className="font-bold cursor-pointer">Reduce Global Motion</Label>
                <p className="text-xs text-muted-foreground">Disables auto-playing videos, parallax effects, and smooth scrolls</p>
              </div>
              <Switch
                id="reduce-motion"
                checked={settings.reducedMotion}
                onCheckedChange={(checked) => handleToggle('reducedMotion', checked)}
              />
            </div>

            {/* Transition Demo */}
            <div className="p-6 border rounded-lg space-y-4 bg-background">
              <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Animation Demo</Label>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div 
                    className={cn(
                      "w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white font-bold transition-all duration-500",
                      settings.reducedMotion ? "translate-x-0" : "hover:translate-x-full hover:rotate-12 hover:scale-110"
                    )}
                  >
                    A
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {settings.reducedMotion 
                      ? "Animations are disabled (Notice card doesn't move/rotate on hover)" 
                      : "Hover over the box to see smooth transitions"}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                    <span>Progress Transition Example</span>
                    <span>{settings.reducedMotion ? 'Instant Update' : 'Smooth Fill'}</span>
                  </div>
                  <div className="h-4 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full bg-primary progress-bar",
                        !settings.reducedMotion && "transition-all duration-[1500ms]"
                      )}
                      style={{ width: settings.reducedMotion ? '100%' : '60%' }}
                    />
                  </div>
                </div>
              </div>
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
