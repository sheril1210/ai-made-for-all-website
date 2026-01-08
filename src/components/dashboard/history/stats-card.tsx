import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from "@/components/ui/card"

interface StatsCardProps {
    title: string
    value: string | number
    icon: LucideIcon
    description?: string
    className?: string
    trend?: string
}

export function StatsCard({ title, value, icon: Icon, description, className, trend }: StatsCardProps) {
    return (
        <Card className={cn("border-none shadow-xl shadow-slate-200/50 bg-white rounded-2xl overflow-hidden", className)}>
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{title}</span>
                    <div className="p-2 bg-indigo-50 rounded-lg">
                        <Icon className="h-5 w-5 text-indigo-600" />
                    </div>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-slate-900">{value}</span>
                </div>
                {description && (
                    <p className="text-xs text-slate-400 mt-2 font-bold">
                        {trend && <span className="text-emerald-500 mr-1">{trend}</span>}
                        {description}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
