
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
    console.log('--- Debugging Dreyfus Data ---');

    const { data, error } = await supabase
        .from('dreyfus_progression')
        .select('*');

    if (error) {
        console.error('Error fetching data:', error);
        return;
    }

    console.log(`Total Records: ${data.length}`);

    // 1. Check Stage Counts
    const counts = {};
    data.forEach(r => {
        const s = r.current_stage || 'beginner';
        counts[s] = (counts[s] || 0) + 1;
    });
    console.log('Stage Distribution:', counts);

    // 2. Check Timing (Avg Weeks)
    const durations = {};
    data.forEach(r => {
        if (!r.last_progression_date) return;

        // Logic from server action:
        const start = new Date(r.created_at);
        const end = new Date(r.last_progression_date);
        // Allow small negative diffs (clock drift) to be 0
        let diff = end.getTime() - start.getTime();
        if (diff < 0) diff = 0;

        const weeks = diff / (1000 * 60 * 60 * 24 * 7);

        if (!durations[r.current_stage]) durations[r.current_stage] = [];
        durations[r.current_stage].push(weeks);

        if (weeks < 0.1) {
            console.log(`[FAST] User ${r.user_id.slice(0, 5)} at ${r.current_stage}: ${weeks.toFixed(4)} weeks`);
        }
    });

    Object.keys(durations).forEach(stage => {
        const arr = durations[stage];
        const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
        console.log(`Stage: ${stage} | Count: ${arr.length} | Avg Weeks: ${avg.toFixed(2)}`);
    });

    // 3. Check Dropout Logic
    // Pool logic simulation
    const pool = {
        beginner: (counts['beginner'] || 0) + (counts['intermediate'] || 0) + (counts['competent'] || 0) + (counts['proficient'] || 0) + (counts['expert'] || 0),
        intermediate: (counts['intermediate'] || 0) + (counts['competent'] || 0) + (counts['proficient'] || 0) + (counts['expert'] || 0),
        competent: (counts['competent'] || 0) + (counts['proficient'] || 0) + (counts['expert'] || 0),
        proficient: (counts['proficient'] || 0) + (counts['expert'] || 0),
        expert: (counts['expert'] || 0)
    };

    console.log('\nPools:', pool);

    const getRate = (numerator, denominator) => denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;

    console.log('Adv Rates:');
    console.log('B->I:', getRate(pool.intermediate, pool.beginner) + '%');
    console.log('I->C:', getRate(pool.competent, pool.intermediate) + '%');
    console.log('C->P:', getRate(pool.proficient, pool.competent) + '%');

    console.log('Dropout Rates:');
    console.log('B:', (100 - getRate(pool.intermediate, pool.beginner)) + '%');
    console.log('I:', (100 - getRate(pool.competent, pool.intermediate)) + '%');
}

run();
