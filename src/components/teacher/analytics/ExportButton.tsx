"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { exportToCSV } from "@/lib/utils/csv-export"

interface ExportButtonProps {
    data: any[]
    filename: string
    label?: string
    variant?: "default" | "outline" | "ghost" | "secondary"
    size?: "default" | "sm" | "lg" | "icon"
}

export function ExportButton({ 
    data, 
    filename, 
    label = "Export to CSV",
    variant = "outline",
    size = "sm"
}: ExportButtonProps) {
    return (
        <Button 
            variant={variant} 
            size={size} 
            onClick={() => exportToCSV(data, filename)}
            className="flex items-center gap-2"
        >
            <Download className="h-4 w-4" />
            {label}
        </Button>
    )
}
