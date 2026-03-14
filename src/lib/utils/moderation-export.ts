/**
 * Compliance Export Utility (FR102)
 * Transforms moderation logs into CSV format for auditing.
 */

export interface ModerationLogEntry {
  id: string;
  moderator_name: string;
  action: string;
  content_type: string;
  course_title: string;
  created_at: string;
  reason: string | null;
}

export function exportModerationLogToCSV(logs: ModerationLogEntry[]) {
  const headers = [
    'Date',
    'Moderator',
    'Action',
    'Content Type',
    'Course',
    'Reason'
  ];

  const rows = logs.map(log => [
    new Date(log.created_at).toLocaleString(),
    log.moderator_name || 'System',
    log.action,
    log.content_type,
    log.course_title || 'N/A',
    (log.reason || '').replace(/,/g, ';').replace(/\n/g, ' ') // Escape for CSV
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `moderation_log_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
