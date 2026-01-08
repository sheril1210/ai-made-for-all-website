export type AgeGroup = '10-13' | '14-17' | '18-22';

export const AGE_GROUP_STYLES = {
    '10-13': {
        container: 'age-group-10-13 bg-sky-50 p-8 rounded-[2rem] border-4 border-sky-200 shadow-[0_10px_40px_rgba(14,165,233,0.15)]',
        prose: 'prose-xl prose-sky', // Much larger text
        heading: 'text-5xl font-black text-sky-600 tracking-tight drop-shadow-sm font-sans', // Playful color
        subheading: 'text-3xl font-black text-sky-500',
        body: 'text-xl leading-relaxed text-slate-700 font-medium',
        feedback: {
            success: 'Awesome! 🌟',
            complete: 'Great Job! 🎉',
            button: 'bg-yellow-400 hover:bg-yellow-500 text-slate-900 rounded-full px-8 py-6 text-2xl font-black shadow-[0_10px_20px_rgba(250,204,21,0.4)] hover:scale-105 active:scale-95 transition-all border-b-4 border-yellow-600' // Kid button
        },
        banner: {
            className: 'bg-yellow-100 border-4 border-yellow-300 rounded-3xl p-8 text-center animate-in zoom-in duration-500 shadow-xl transform rotate-1 mb-8',
            title: 'Great Job! 🌟',
            titleClass: 'text-4xl font-black text-yellow-600 mb-2',
            message: 'You completed this module! You are amazing!',
            messageClass: 'text-xl font-bold text-yellow-700'
        },
        iconColor: 'text-sky-500',
        card: 'border-sky-200 bg-white shadow-lg shadow-sky-100',
    },
    '14-17': {
        container: 'age-group-14-17 bg-slate-50 p-8 rounded-2xl border border-slate-200',
        prose: 'prose-lg', // Standard font size but slightly larger for readability
        heading: 'text-4xl font-bold text-indigo-900 tracking-tight', // Balanced color
        subheading: 'text-2xl font-semibold text-indigo-800',
        body: 'text-lg leading-relaxed text-slate-700', // Normal spacing
        feedback: {
            success: 'Nice work!',
            complete: 'Module completed.',
            button: 'bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 text-lg font-semibold shadow-md transition-all'
        },
        banner: {
            className: 'bg-indigo-50 border border-indigo-200 rounded-xl p-6 text-center animate-in fade-in duration-500 mb-8',
            title: 'Nice Work! 👍',
            titleClass: 'text-2xl font-bold text-indigo-900 mb-1',
            message: 'You have successfully completed this module.',
            messageClass: 'text-base text-indigo-700'
        },
        iconColor: 'text-indigo-600',
        card: 'border-slate-200 bg-white shadow-sm',
    },
    '18-22': {
        container: 'age-group-18-22 bg-white', // Clean, professional
        prose: 'prose-base', // Professional size
        heading: 'text-3xl font-bold text-slate-900 tracking-tight', // Professional
        subheading: 'text-xl font-semibold text-slate-800',
        body: 'text-base leading-snug text-slate-600', // Tighter spacing
        feedback: {
            success: 'Progress saved.',
            complete: 'Module completed.',
            button: 'bg-slate-900 hover:bg-slate-800 text-white rounded-lg px-5 py-2.5 text-sm font-medium transition-colors'
        },
        banner: {
            className: 'bg-slate-50 border-l-4 border-slate-900 p-4 mb-8 animate-in slide-in-from-left duration-300',
            title: 'Module Completed',
            titleClass: 'text-lg font-bold text-slate-900',
            message: 'Points have been credited to your profile.',
            messageClass: 'text-sm text-slate-600'
        },
        iconColor: 'text-slate-700',
        card: 'border border-slate-200 bg-white',
    }
};

export const getAgeGroupStyles = (ageGroup?: string) => {
    // Default to 14-17 if age group is missing or invalid
    if (!ageGroup || !['10-13', '14-17', '18-22'].includes(ageGroup)) {
        return AGE_GROUP_STYLES['14-17'];
    }
    return AGE_GROUP_STYLES[ageGroup as AgeGroup];
};
