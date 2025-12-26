'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function ParentDashboardPage() {
  const supabase = createClient();
  const router = useRouter();

  const [childEmail, setChildEmail] = useState('');
  const [newChildName, setNewChildName] = useState('');
  const [dob, setDob] = useState({ mm: '', dd: '', yyyy: '' });
  const [optionalEmail, setOptionalEmail] = useState('');
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    loadLinkedChildren();
  }, []);

  const loadLinkedChildren = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('parent_child_links')
      .select(`
        id, status, linked_at,
        child:profiles!child_id(id, full_name),
        student:students!child_id(id, date_of_birth)
      `)
      .eq('parent_id', user.id);

    setChildren(data || []);
  };

  const handleSendLinkRequest = async () => {
    setLoading(true);
    setMessage(null);

    const res = await fetch('/api/parent-child-link/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ childEmail }),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMessage(json.error || 'Failed to send link request');
      return;
    }

    setMessage('Link request sent to child email.');
    await loadLinkedChildren();
  };

  const handleCreateAndLink = async () => {
    setLoading(true);
    setMessage(null);

    const dobString = `${dob.yyyy}-${dob.mm}-${dob.dd}`;

    const res = await fetch('/api/parent-child-link/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: newChildName,
        dateOfBirth: dobString,
        email: optionalEmail || null,
      }),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMessage(json.error || 'Failed to create child account');
      return;
    }

    setMessage('Child account created and linked.');
    await loadLinkedChildren();
  };

  const calcAge = (dobStr: string) => {
    const d = new Date(dobStr);
    return Math.floor(
      (Date.now() - d.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold mb-4">Parent Dashboard</h1>

      {message && (
        <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-800">
          {message}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Link Your Child&apos;s Account</CardTitle>
          <p>Monitor your child&apos;s learning progress and support their AI education journey.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Option 1 */}
          <Card>
            <CardHeader>
              <CardTitle>Option 1: Link Existing Student Account</CardTitle>
              <p>If your child already has an account on the platform</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Child's Email Address"
                value={childEmail}
                onChange={(e) => setChildEmail(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                We&apos;ll send your child a link request. They must accept before you can view their progress.
              </p>
              <Button onClick={handleSendLinkRequest} disabled={loading}>
                {loading ? 'Sending…' : 'Send Link Request'}
              </Button>
            </CardContent>
          </Card>

          <div className="text-center text-sm font-semibold">━━━━ OR ━━━━</div>

          {/* Option 2 */}
          <Card>
            <CardHeader>
              <CardTitle>Option 2: Create New Student Account for My Child</CardTitle>
              <p>If your child doesn&apos;t have an account yet</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Child's Full Name *"
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
              />
              <div className="flex space-x-2">
                <Input
                  placeholder="MM"
                  className="w-20"
                  value={dob.mm}
                  onChange={(e) => setDob({ ...dob, mm: e.target.value })}
                />
                <Input
                  placeholder="DD"
                  className="w-20"
                  value={dob.dd}
                  onChange={(e) => setDob({ ...dob, dd: e.target.value })}
                />
                <Input
                  placeholder="YYYY"
                  className="w-24"
                  value={dob.yyyy}
                  onChange={(e) => setDob({ ...dob, yyyy: e.target.value })}
                />
              </div>
              <Input
                placeholder="Child's Email (Optional)"
                value={optionalEmail}
                onChange={(e) => setOptionalEmail(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Account will be created immediately. If your child is under 13, parental consent is automatically granted.
              </p>
              <Button onClick={handleCreateAndLink} disabled={loading}>
                {loading ? 'Creating…' : 'Create & Link Account'}
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Currently Linked Children</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {children.length === 0 && <p className="text-sm text-muted-foreground">No children linked yet.</p>}
          {children.map((link) => (
            <div key={link.id} className="flex justify-between items-center border rounded-md p-3">
              <div>
                <div className="font-medium">{link.child?.full_name || 'Unknown'}</div>
                {link.student?.date_of_birth && (
                  <div className="text-sm">
                    Age {calcAge(link.student.date_of_birth)} • Status: {link.status}
                  </div>
                )}
                <div className="text-xs text-muted-foreground">Linked: {new Date(link.linked_at).toLocaleDateString()}</div>
              </div>
              <div className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => router.push(`/parent/child/${link.child?.id}/progress`)}>
                  View Progress
                </Button>
                <Button size="sm" variant="outline">Manage</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
