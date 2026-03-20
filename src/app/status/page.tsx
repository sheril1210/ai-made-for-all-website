'use client';

import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Database, 
  Cloud, 
  Globe, 
  Clock, 
  ExternalLink,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  environment: string;
  uptime: number;
  services: {
    database: 'up' | 'down' | 'unknown';
    storage: 'up' | 'down' | 'unknown';
    api: 'up' | 'down';
  };
  responseTime: number;
  error?: string;
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setHealth(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch status:', err);
      setError('Could not connect to health check service.');
    } finally {
      setLoading(false);
      setLastRefreshed(new Date());
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: 'healthy' | 'degraded' | 'unhealthy' | 'up' | 'down' | 'unknown') => {
    switch (status) {
      case 'healthy':
      case 'up':
        return <CheckCircle2 className="h-6 w-6 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="h-6 w-6 text-amber-500" />;
      case 'unhealthy':
      case 'down':
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Clock className="h-6 w-6 text-muted-foreground" />;
    }
  };

  const getOverallStatusText = () => {
    if (loading && !health) return 'Checking systems...';
    if (error) return 'System Status Unknown';
    
    switch (health?.status) {
      case 'healthy':
        return 'All Systems Operational';
      case 'degraded':
        return 'Partial System Degradation';
      case 'unhealthy':
        return 'Major System Outage';
      default:
        return 'Analyzing Status...';
    }
  };

  const getOverallStatusColor = () => {
    if (loading && !health) return 'bg-muted';
    if (error) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    
    switch (health?.status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'degraded':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
      case 'unhealthy':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-muted';
    }
  };

  return (
    <div className="container max-w-4xl py-12 px-4 space-y-8">
      <header className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">System Status</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Real-time updates on the health and performance of AI Made For All.
        </p>
      </header>

      {/* Primary Status Banner */}
      <Card className={`overflow-hidden border-2`}>
        <div className={`p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 ${getOverallStatusColor()}`}>
          <div className="flex items-center gap-4">
            {health && getStatusIcon(health.status)}
            {!health && !loading && <AlertCircle className="h-10 w-10 text-red-500" />}
            {loading && !health && <Clock className="h-10 w-10 animate-pulse text-muted-foreground" />}
            <div>
              <h2 className="text-2xl font-bold">{getOverallStatusText()}</h2>
              <p className="opacity-90">
                {health?.timestamp ? `As of ${new Date(health.timestamp).toLocaleString()}` : 'Verifying current status...'}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchStatus} 
            disabled={loading}
            className="bg-background/50 hover:bg-background/80"
          >
            {loading ? 'Refreshing...' : 'Refresh Now'}
          </Button>
        </div>
      </Card>

      {/* Individual Services */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Database</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {getStatusIcon(health?.services.database || 'unknown')}
              <span className="text-2xl font-bold uppercase text-xs tracking-wider">
                {health?.services.database === 'up' ? 'Operational' : health?.services.database === 'down' ? 'Unavailable' : 'Unknown'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Supabase PostgreSQL Instance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage</CardTitle>
            <Cloud className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {getStatusIcon(health?.services.storage || 'unknown')}
              <span className="text-2xl font-bold uppercase text-xs tracking-wider">
              {health?.services.storage === 'up' ? 'Operational' : health?.services.storage === 'down' ? 'Degraded' : 'Unknown'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Supabase Object Storage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Server</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {getStatusIcon(health?.services.api || 'unknown')}
              <span className="text-2xl font-bold uppercase text-xs tracking-wider">
              {health?.services.api === 'up' ? 'Operational' : health?.services.api === 'down' ? 'Down' : 'Unknown'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Vercel Edge & Serverless
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Performance
          </h3>
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Response Time (Health API)</span>
                  <Badge variant={health && health.responseTime < 500 ? "secondary" : "outline"}>
                    {health ? `${health.responseTime}ms` : '--'}
                  </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Uptime Target (Peak Hours)</span>
                  <Badge variant="secondary">99.5%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Peak School Hours</span>
                  <span className="text-xs font-medium">8:00 AM - 3:00 PM Local</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <ExternalLink className="h-5 w-5 text-blue-500" />
            External Providers
          </h3>
          <div className="space-y-3">
            <a 
              href="https://vercel-status.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
            >
              <span className="text-sm font-medium">Vercel Status</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
            <a 
              href="https://status.supabase.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
            >
              <span className="text-sm font-medium">Supabase Status</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
            <a 
              href="https://status.uptimerobot.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-md border hover:bg-muted transition-colors"
            >
              <span className="text-sm font-medium">Uptime Monitoring Dashboard</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </a>
          </div>
        </section>
      </div>

      <footer className="pt-8 text-center text-sm text-muted-foreground">
        <p>AI Made For All Status Center • Last updated: {lastRefreshed.toLocaleTimeString()}</p>
        <p className="mt-2 text-xs">Uptime data is calculated based on external monitors checking every 5 minutes.</p>
      </footer>
    </div>
  );
}
