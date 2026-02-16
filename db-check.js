const { createClient } = require('@supabase/supabase-js');

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

const supabase = createClient(url, key);

async function check() {
    try {
        console.log('Checking profiles count...');
        const { count, error } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true });

        if (error) {
            console.error('Error fetching count:', error);
        } else {
            console.log('Profiles count:', count);
        }

        console.log('Checking for email column...');
        const { data: cols, error: cError } = await supabase
            .from('profiles')
            .select('*')
            .limit(1);

        if (cError) {
            console.error('Error fetching sample:', cError);
        } else if (cols && cols.length > 0) {
            console.log('Columns in profiles:', Object.keys(cols[0]));
            console.log('Sample profiles:', cols);
        } else {
            console.log('No profiles found.');
        }

        console.log('Checking certificates table for columns...');
        const { data: certs, error: certError } = await supabase
            .from('certificates')
            .select('*')
            .limit(1);

        if (certError) {
            console.error('Error fetching certificates:', certError);
        } else if (certs && certs.length > 0) {
            console.log('First certificate:', certs[0]);
            console.log('Columns:', Object.keys(certs[0]));
        } else {
            console.log('No certificates found, unable to inspect columns directly.');
        }
    } catch (e) {
        console.error('Unexpected error:', e);
    }
}

check();
