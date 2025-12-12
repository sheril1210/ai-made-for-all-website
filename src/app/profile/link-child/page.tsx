'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Users, Mail, UserPlus, CheckCircle, Clock, X } from 'lucide-react';

interface LinkedChild {
  id: string;
  childName: string;
  age?: number;
  status: 'active' | 'pending' | 'rejected';
  linkedAt?: string;
  createdAt: string;
}

/**
 * Story 2.5: Parent-Child Account Linking Interface
 * Two options: link existing account or create new child account
 */
export default function LinkChildPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();

  const [loading, setLoading] = useState(true);
  const [linkedChildren, setLinkedChildren] = useState<LinkedChild[]>([]);
  const [activeTab, setActiveTab] = useState<'existing' | 'new'>('existing');

  // Link existing account form
  const [childEmail, setChildEmail] = useState('');
  const [linkingExisting, setLinkingExisting] = useState(false);
  const [linkExistingError, setLinkExistingError] = useState<string | null>(null);
  const [linkExistingSuccess, setLinkExistingSuccess] = useState(false);

  // Create new account form
  const [childName, setChildName] = useState('');
  const [childDOB, setChildDOB] = useState({ month: '', day: '', year: '' });
  const [childEmailOptional, setChildEmailOptional] = useState('');
  const [creatingNew, setCreatingNew] = useState(false);
  const [createNewError, setCreateNewError] = useState<string | null>(null);
  const [createNewSuccess, setCreateNewSuccess] = useState(false);

  useEffect(() => {
    checkAccess();
  }, []);

  async function checkAccess() {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/login');
        return;
      }

      // Verify user has parent role
      const { data: roles } = await supabase
        .from('profile_roles')
        .select('role_name')
        .eq('user_id', session.user.id)
        .eq('deleted_at', null);

      const hasParentRole = roles?.some(r => r.role_name === 'parent');

      if (!hasParentRole) {
        router.push('/');
        return;
      }

      await loadLinkedChildren();
      setLoading(false);
    } catch (err) {
      console.error('Error checking access:', err);
      setLoading(false);
    }
  }

  async function loadLinkedChildren() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data: links, error } = await supabase
        .from('parent_child_links')
        .select(`
          id,
          child_id,
          status,
          linked_at,
          created_at,
          profiles!parent_child_links_child_id_fkey (
            full_name
          ),
          students (
            age_group
          )
        `)
        .eq('parent_id', session.user.id)
        .eq('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading linked children:', error);
        return;
      }

      const children: LinkedChild[] = (links || []).map((link: any) => ({
        id: link.id,
        childName: link.profiles?.full_name || 'Unknown',
        status: link.status,
        linkedAt: link.linked_at,
        createdAt: link.created_at,
      }));

      setLinkedChildren(children);
    } catch (err) {
      console.error('Error loading linked children:', err);
    }
  }

  async function handleLinkExisting(e: React.FormEvent) {
    e.preventDefault();
    setLinkExistingError(null);
    setLinkExistingSuccess(false);
    setLinkingExisting(true);

    try {
      const response = await fetch('/api/parent-child-link/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send link request');
      }

      setLinkExistingSuccess(true);
      setChildEmail('');
      await loadLinkedChildren();
    } catch (err: any) {
      setLinkExistingError(err.message);
    } finally {
      setLinkingExisting(false);
    }
  }

  async function handleCreateNew(e: React.FormEvent) {
    e.preventDefault();
    setCreateNewError(null);
    setCreateNewSuccess(false);
    setCreatingNew(true);

    try {
      const dateOfBirth = `${childDOB.year}-${childDOB.month.padStart(2, '0')}-${childDOB.day.padStart(2, '0')}`;

      const response = await fetch('/api/parent-child-link/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: childName,
          dateOfBirth,
          email: childEmailOptional || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create child account');
      }

      setCreateNewSuccess(true);
      setChildName('');
      setChildDOB({ month: '', day: '', year: '' });
      setChildEmailOptional('');
      await loadLinkedChildren();
    } catch (err: any) {
      setCreateNewError(err.message);
    } finally {
      setCreatingNew(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
            <Users className="w-8 h-8 mr-3 text-blue-600" />
            Link Your Child's Account
          </h1>
          <p className="text-gray-600">
            Monitor your child's learning progress and support their AI education journey.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('existing')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'existing'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Link Existing Account
            </button>
            <button
              onClick={() => setActiveTab('new')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'new'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Create New Account
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'existing' ? (
              <div>
                <p className="text-gray-600 mb-6">
                  If your child already has an account on the platform
                </p>

                {linkExistingSuccess && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-900">Link Request Sent!</p>
                        <p className="text-sm text-green-800 mt-1">
                          We've sent your child a link request. They must accept before you can view their progress.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleLinkExisting} className="space-y-4">
                  <div>
                    <Label htmlFor="childEmail">Child's Email Address</Label>
                    <Input
                      id="childEmail"
                      type="email"
                      value={childEmail}
                      onChange={(e) => setChildEmail(e.target.value)}
                      placeholder="child@example.com"
                      required
                      disabled={linkingExisting}
                      className="mt-1"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      We'll send your child a link request. They must accept before you can view their progress.
                    </p>
                  </div>

                  {linkExistingError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-800 text-sm">{linkExistingError}</p>
                    </div>
                  )}

                  <Button type="submit" disabled={linkingExisting || !childEmail}>
                    {linkingExisting ? (
                      <>
                        <Mail className="w-4 h-4 mr-2 animate-pulse" />
                        Sending Request...
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 mr-2" />
                        Send Link Request
                      </>
                    )}
                  </Button>
                </form>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-6">
                  If your child doesn't have an account yet
                </p>

                {createNewSuccess && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-900">Child Account Created & Linked!</p>
                        <p className="text-sm text-green-800 mt-1">
                          The account has been successfully created and linked to your parent account.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleCreateNew} className="space-y-4">
                  <div>
                    <Label htmlFor="childName">Child's Full Name *</Label>
                    <Input
                      id="childName"
                      type="text"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                      placeholder="John Doe"
                      required
                      disabled={creatingNew}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Date of Birth *</Label>
                    <div className="grid grid-cols-3 gap-2 mt-1">
                      <Input
                        type="text"
                        placeholder="MM"
                        value={childDOB.month}
                        onChange={(e) => setChildDOB({ ...childDOB, month: e.target.value })}
                        maxLength={2}
                        required
                        disabled={creatingNew}
                      />
                      <Input
                        type="text"
                        placeholder="DD"
                        value={childDOB.day}
                        onChange={(e) => setChildDOB({ ...childDOB, day: e.target.value })}
                        maxLength={2}
                        required
                        disabled={creatingNew}
                      />
                      <Input
                        type="text"
                        placeholder="YYYY"
                        value={childDOB.year}
                        onChange={(e) => setChildDOB({ ...childDOB, year: e.target.value })}
                        maxLength={4}
                        required
                        disabled={creatingNew}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="childEmailOptional">Child's Email (Optional)</Label>
                    <Input
                      id="childEmailOptional"
                      type="email"
                      value={childEmailOptional}
                      onChange={(e) => setChildEmailOptional(e.target.value)}
                      placeholder="child@example.com"
                      disabled={creatingNew}
                      className="mt-1"
                    />
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      Account will be created immediately. If your child is under 13, parental consent is automatically granted.
                    </p>
                  </div>

                  {createNewError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-800 text-sm">{createNewError}</p>
                    </div>
                  )}

                  <Button type="submit" disabled={creatingNew || !childName || !childDOB.month || !childDOB.day || !childDOB.year}>
                    {creatingNew ? (
                      <>
                        <UserPlus className="w-4 h-4 mr-2 animate-pulse" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create & Link Account
                      </>
                    )}
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Currently Linked Children */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Currently Linked Children</h2>

          {linkedChildren.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No linked children yet</p>
          ) : (
            <div className="space-y-4">
              {linkedChildren.map((child) => (
                <Card key={child.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{child.childName}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          {child.status === 'active' && (
                            <>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-green-600">Active</span>
                            </>
                          )}
                          {child.status === 'pending' && (
                            <>
                              <Clock className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm text-yellow-600">Pending</span>
                            </>
                          )}
                          {child.status === 'rejected' && (
                            <>
                              <X className="w-4 h-4 text-red-500" />
                              <span className="text-sm text-red-600">Rejected</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {child.status === 'active' && (
                        <Button variant="outline" size="sm">
                          View Progress
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        Manage
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
