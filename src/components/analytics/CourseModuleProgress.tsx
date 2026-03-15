'use client';

import React from 'react';
import { CheckCircle2, Circle, Lock, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ModuleStep {
  id: string;
  title: string;
  status: 'locked' | 'not_started' | 'in_progress' | 'completed';
  completedAt?: string;
}

interface CourseModuleProgressProps {
  modules: ModuleStep[];
  childName: string;
}

/**
 * Story 9.3: Course Module Progress component
 * Displays status icon, title, and completion date
 */
export function CourseModuleProgress({ modules, childName }: CourseModuleProgressProps) {
  if (!modules || modules.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400 font-medium">
        No modules found for this course.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-slate-900">Module Breakdown</h3>
        <Badge variant="outline" className="rounded-full border-slate-200 text-slate-500">
          {modules.filter(m => m.status === 'completed').length} / {modules.length} Complete
        </Badge>
      </div>

      <div className="space-y-3">
        {modules.map((module) => (
          <div
            key={module.id}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
              module.status === 'completed'
                ? 'bg-green-50/50 border-green-100'
                : module.status === 'in_progress'
                ? 'bg-blue-50/50 border-blue-100 shadow-sm'
                : module.status === 'locked'
                ? 'bg-slate-50 border-slate-100 opacity-60'
                : 'bg-white border-slate-100'
            }`}
          >
            <div className="flex-shrink-0">
              {module.status === 'completed' ? (
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
              ) : module.status === 'in_progress' ? (
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center animate-pulse">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              ) : module.status === 'locked' ? (
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Lock className="w-6 h-6 text-slate-400" />
                </div>
              ) : (
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200">
                  <Circle className="w-6 h-6 text-slate-300" />
                </div>
              )}
            </div>

            <div className="flex-grow min-w-0">
              <h4 className={`font-bold truncate ${
                module.status === 'locked' ? 'text-slate-400' : 'text-slate-900'
              }`}>
                {module.title}
              </h4>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-xs font-black uppercase tracking-widest ${
                  module.status === 'completed' ? 'text-green-600' :
                  module.status === 'in_progress' ? 'text-blue-600' :
                  'text-slate-400'
                }`}>
                  {module.status === 'completed' ? 'Complete' :
                   module.status === 'in_progress' ? 'In Progress' :
                   module.status === 'locked' ? 'Locked' : 'Not Started'}
                </span>
                {module.completedAt && (
                   <span className="text-[10px] text-slate-400 font-bold">• {new Date(module.completedAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>

            {module.status === 'completed' && (
              <Badge variant="success" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">
                ✓
              </Badge>
            )}
          </div>
        ))}
      </div>

      <p className="text-[11px] text-slate-400 font-medium italic mt-6 px-1">
        * Note: Module content is restricted to student access to ensure an age-appropriate learning environment.
      </p>
    </div>
  );
}
