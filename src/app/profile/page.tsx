'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  User,
  Camera,
  Trash2,
  Info,
  Calendar,
  Mail,
  Shield,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  Home
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Link from 'next/link';

const AVATAR_LIMIT_MB = 2;
const AVATAR_BUCKET = 'avatars';

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [profile, setProfile] = useState<any>(null);
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [initializingStorage, setInitializingStorage] = useState(false);
  const [showFixStorage, setShowFixStorage] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      setLoading(true);
      setError(null);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      // Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError) throw profileError;

      // Fetch Role
      const { data: roleData } = await supabase
        .rpc('get_primary_role', { p_user_id: session.user.id });

      // Fetch Student Data if applicable
      let sData = null;
      if (roleData === 'student') {
        const { data } = await supabase
          .from('students')
          .select('*')
          .eq('id', session.user.id)
          .single();
        sData = data;
      }

      setProfile({ ...profileData, email: session.user.email, primary_role: roleData });
      setStudentData(sData);
      setFullName(profileData.full_name || '');
      setAvatarUrl(profileData.avatar_url);

    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile information');
    } finally {
      setLoading(false);
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setError(null);
      setSuccess(null);
      const file = e.target.files?.[0];
      if (!file) return;

      // Validation
      if (file.size > AVATAR_LIMIT_MB * 1024 * 1024) {
        setError(`Image size must be less than ${AVATAR_LIMIT_MB}MB`);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        setError('Only JPG and PNG formats are allowed');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Please log in to upload an image');
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to upload photo');
      }

      setAvatarUrl(result.avatarUrl);
      setSuccess('Profile photo updated successfully');
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      console.error('Error uploading avatar:', err);
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const initializeStorage = async () => {
    try {
      setInitializingStorage(true);
      setError(null);

      const response = await fetch('/api/admin/storage/init', {
        method: 'POST',
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Storage initialized! You can now upload your photo.');
        setShowFixStorage(false);
      } else {
        throw new Error(result.error || 'Failed to initialize storage');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initialize storage');
    } finally {
      setInitializingStorage(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setSuccess('Profile updated successfully');
    } catch (err: any) {
      setError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', user.id);

      if (updateError) throw updateError;

      await supabase.auth.signOut();
      router.push('/login?error=account_deactivated');
    } catch (err: any) {
      setError('Failed to deactivate account');
      setShowDeactivateDialog(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Nav Header */}
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Link href="/">
                <Button variant="ghost" size="icon" className="rounded-xl text-slate-500 hover:bg-slate-50" title="Home">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" className="rounded-xl text-slate-500 hover:bg-slate-50" title="Back to Dashboard">
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </Link>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">My Profile</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">
                Account Settings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-slate-900 leading-none">{profile.full_name}</p>
              <p className="text-[10px] font-bold text-slate-400 leading-none mt-1.5 uppercase tracking-tighter">
                {profile.primary_role}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-indigo-500" />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-20">
        <div className="space-y-6">
          {/* Status Messages */}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center gap-3 text-rose-600">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-bold tracking-tight">{error}</p>
              </div>
              {showFixStorage && (
                <Button
                  onClick={initializeStorage}
                  disabled={initializingStorage}
                  variant="outline"
                  className="w-full sm:w-auto self-start mt-1 bg-white border-rose-200 text-rose-600 hover:bg-rose-50"
                  size="sm"
                >
                  {initializingStorage ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Initializing Storage...
                    </>
                  ) : (
                    'Fix Setup: Initialize Storage'
                  )}
                </Button>
              )}
            </div>
          )}
          {success && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 animate-in fade-in slide-in-from-top-2 duration-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p className="text-sm font-bold tracking-tight">{success}</p>
            </div>
          )}

          <Card className="border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden bg-white">
            <CardContent className="p-8 md:p-12">
              <div className="space-y-10">
                {/* Avatar Section */}
                <section>
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-[2.5rem] bg-slate-50 border-4 border-white shadow-xl flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-12 h-12 text-slate-300" />
                        )}
                        {uploading && (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center hover:bg-indigo-700 transition-all hover:scale-110 active:scale-95"
                      >
                        <Camera className="w-5 h-5" />
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/jpeg,image/png"
                        onChange={handleAvatarUpload}
                      />
                    </div>
                    <div className="text-center md:text-left">
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Profile Photo</h3>
                      <p className="text-slate-500 text-sm font-medium mt-1">
                        Upload a photo to help others recognize you.
                      </p>
                      <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg">
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                          Max 2MB, JPG or PNG format
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <Separator className="bg-slate-100" />

                {/* Personal Information */}
                <form onSubmit={handleUpdateProfile} className="space-y-8">
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-indigo-50 rounded-lg text-indigo-500">
                        <Shield className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">Personal Information</h3>
                    </div>

                    <div className="grid gap-6">
                      <div className="space-y-2.5">
                        <Label htmlFor="fullName" className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                          Full Name *
                        </Label>
                        <Input
                          id="fullName"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className="h-14 px-6 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-bold text-slate-900 placeholder:text-slate-300"
                        />
                      </div>

                      <div className="space-y-2.5">
                        <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                          Email Address
                        </Label>
                        <div className="relative group">
                          <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                          <Input
                            disabled
                            value={profile.email}
                            className="h-14 pl-14 pr-6 rounded-2xl bg-slate-50 border-slate-100 font-bold text-slate-400 cursor-not-allowed border-dashed"
                          />
                          <div className="absolute right-6 top-1/2 -translate-y-1/2">
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest whitespace-nowrap">
                              Read Only
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                          My Role
                        </Label>
                        <div className="flex items-center gap-4 p-4 bg-indigo-50/50 border border-indigo-100/50 rounded-2xl">
                          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-600 shadow-sm shadow-indigo-100">
                            <Shield className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900 capitalize leading-none">
                              {profile.primary_role}
                            </p>
                            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-tighter mt-1 opacity-60">
                              Assigned by system
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Student Specific Section */}
                  {studentData && (
                    <div className="pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-amber-50 rounded-lg text-amber-500">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">Student Information</h3>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-6">
                        <div className="space-y-2.5">
                          <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                            Date of Birth
                          </Label>
                          <div className="h-14 px-6 rounded-2xl bg-slate-50 border border-slate-100 border-dashed flex items-center font-bold text-slate-400">
                            {new Date(studentData.date_of_birth).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                            Age Group
                          </Label>
                          <div className="h-14 px-6 rounded-2xl bg-amber-50 border border-amber-100/50 flex items-center font-black text-amber-600">
                            {studentData.age_group} years
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="bg-slate-100" />

                  {/* Account Metadata */}
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                        Member Since
                      </h4>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-black text-slate-700">
                          {new Date(profile.created_at).toLocaleDateString('en-US', {
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                        Account Status
                      </h4>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-black text-emerald-600 capitalize">
                          {profile.account_status || 'Active'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="flex-1 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black text-white shadow-lg shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        'Save Changes'
                      )}
                    </Button>
                    <Link href="/dashboard" className="flex-1">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full h-14 rounded-2xl border-2 border-slate-100 font-black text-slate-500 hover:bg-slate-50 active:scale-95"
                      >
                        Cancel
                      </Button>
                    </Link>
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-2 border-rose-100 shadow-[0_8px_30px_rgb(225,29,72,0.04)] rounded-[2rem] overflow-hidden bg-rose-50/30">
            <CardContent className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                <div>
                  <h3 className="text-xl font-black text-rose-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
                    <AlertTriangle className="w-6 h-6" />
                    Danger Zone
                  </h3>
                  <p className="text-rose-700/60 text-sm font-bold mt-2 max-w-md">
                    Deactivating your account will preserve your data but prevent you from accessing the platform. You can contact support to reactivate.
                  </p>
                </div>
                <Button
                  onClick={() => setShowDeactivateDialog(true)}
                  className="h-14 px-8 rounded-2xl bg-rose-600 hover:bg-rose-700 font-black text-white shadow-xl shadow-rose-200 transition-all active:scale-95 whitespace-nowrap"
                >
                  Deactivate Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Deactivation Dialog */}
      <Dialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
        <DialogContent className="max-w-md bg-white rounded-[2rem] border-0 p-0 overflow-hidden shadow-2xl">
          <div className="p-8 pb-0">
            <div className="w-16 h-16 rounded-[1.5rem] bg-rose-50 flex items-center justify-center text-rose-600 mb-6 mx-auto sm:mx-0">
              <Trash2 className="w-8 h-8" />
            </div>
            <DialogHeader className="text-center sm:text-left">
              <DialogTitle className="text-2xl font-black text-slate-900 tracking-tight">Deactivate Your Account?</DialogTitle>
              <DialogDescription className="text-slate-500 font-bold text-base mt-2">
                Are you sure you want to deactivate?
              </DialogDescription>
            </DialogHeader>

            <div className="mt-8 p-6 bg-slate-50 rounded-2xl space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                What happens next:
              </p>
              <ul className="space-y-3">
                {[
                  "You'll be logged out immediately",
                  "You cannot log back in",
                  "Your data is preserved for compliance",
                  "Contact support to reactivate"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                    <span className="text-sm font-bold text-slate-600">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <DialogFooter className="p-8 pt-6 flex flex-col sm:flex-row gap-4">
            <Button
              variant="outline"
              onClick={() => setShowDeactivateDialog(false)}
              className="flex-1 h-14 rounded-2xl border-2 border-slate-100 font-black text-slate-500 hover:bg-slate-50 shadow-none sm:order-1"
            >
              Wait, Cancel
            </Button>
            <Button
              onClick={handleDeactivate}
              disabled={saving}
              className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-700 font-black text-white shadow-xl shadow-rose-100 sm:order-2"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Yes, Deactivate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
