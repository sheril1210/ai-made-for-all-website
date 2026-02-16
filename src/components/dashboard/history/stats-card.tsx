import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from "@/components/ui/card"

interface StatsCardProps {
    title: string
    value: string | number
    icon: LucideIcon
    description?: string
    trend?: string
    className?: string
}

export function StatsCard({ title, value, icon: Icon, description, trend, className }: StatsCardProps) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex items-center justify-between space-y-0 pb-2">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex flex-col">
                    <div className={`text-2xl font-bold ${className || ''}`}>{value}</div>
                    {(description || trend) && (
                        <p className="text-xs text-muted-foreground mt-1">
                            {trend && <span className="text-emerald-500 font-medium mr-1">{trend}</span>}
                            {description}
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
