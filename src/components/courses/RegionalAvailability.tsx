import React from 'react'
import { Globe, MapPin } from 'lucide-react'

interface RegionalAvailabilityProps {
    regions: string[]
}

export function RegionalAvailability({ regions }: RegionalAvailabilityProps) {
    return (
        <section className="p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Globe size={20} />
                    </div>
                    <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Regional Availability</h2>
                </div>

                <div className="space-y-3">
                    {regions.map((region) => (
                        <div key={region} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-100 transition-colors">
                            <MapPin size={14} className="text-indigo-400" />
                            <span className="text-xs font-black uppercase tracking-tight text-slate-700">{region}</span>
                        </div>
                    ))}
                </div>

                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">
                    Content tailored for regional examples and case studies.
                </p>
            </div>
        </section>
    )
}
