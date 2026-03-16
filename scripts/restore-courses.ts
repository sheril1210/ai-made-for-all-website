
import { createClient } from '@supabase/supabase-js';

const url = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';
const supabase = createClient(url, key);

const ADMIN_ID = 'd2642c93-1b04-4556-aa8d-726419afcbde';

const COURSES = [
    {
        title: 'Introduction to AI',
        slug: 'introduction-to-ai',
        description: 'Learn the basic concepts of Artificial Intelligence, its history, and its impact on the world.',
        short_description: 'Beginner-friendly introduction to AI concepts.',
        dreyfus_stage: 'intermediate', // Target for Beginner/Intermediate users
        status: 'published',
        tags: ['AI Basics', 'History of AI'],
        course_metadata: { skills: ['AI Awareness', 'AI History'], category: 'AI Fundamentals' }
    },
    {
        title: 'Data Science Fundamentals',
        slug: 'data-science',
        description: 'Explore the basics of data science, including data collection, analysis, and visualization.',
        short_description: 'Essentials of data science for beginners.',
        dreyfus_stage: 'intermediate',
        status: 'published',
        tags: ['Data Science', 'Statistics'],
        course_metadata: { skills: ['Data Analysis', 'Visualization'], category: 'Data' }
    },
    {
        title: 'Unsupervised Learning Fundamentals',
        slug: 'unsupervised-learning-fundamentals',
        description: 'Understand the concepts of unsupervised learning, including clustering and dimensionality reduction.',
        short_description: 'Deep dive into unsupervised learning techniques.',
        dreyfus_stage: 'competent',
        status: 'published',
        tags: ['Machine Learning', 'Unsupervised Learning'],
        course_metadata: { skills: ['Clustering', 'PCA'], category: 'Machine Learning' }
    },
    {
        title: 'Neural Networks and Deep Learning',
        slug: 'neural-networks',
        description: 'Learn about the architecture of neural networks and how they power deep learning applications.',
        short_description: 'Core concepts of neural networks and deep learning.',
        dreyfus_stage: 'competent',
        status: 'published',
        tags: ['Deep Learning', 'Neural Networks'],
        course_metadata: { skills: ['CNN', 'RNN'], category: 'Deep Learning' }
    },
    {
        title: 'Machine Learning Algorithms',
        slug: 'machine-learning-algorithms',
        description: 'A comprehensive guide to various machine learning algorithms, from regression to decision trees.',
        short_description: 'Deep dive into ML algorithms.',
        dreyfus_stage: 'expert',
        status: 'published',
        tags: ['Machine Learning', 'Algorithms'],
        course_metadata: { skills: ['Regression', 'Classification'], category: 'Machine Learning' }
    },
    {
        title: 'Model Performance and Tuning',
        slug: 'model-performance-issues',
        description: 'Learn how to evaluate model performance and address issues like overfitting and underfitting.',
        short_description: 'Techniques for improving model performance.',
        dreyfus_stage: 'expert',
        status: 'published',
        tags: ['Machine Learning', 'Optimization'],
        course_metadata: { skills: ['Tuning', 'Evaluation'], category: 'Machine Learning' }
    }
];

async function restore() {
    console.log('Restoring core courses...');

    for (const course of COURSES) {
        const { error } = await supabase.from('courses').upsert({
            ...course,
            created_by: ADMIN_ID
        }, { onConflict: 'slug' });

        if (error) {
            console.error(`Error restoring ${course.slug}:`, error);
        } else {
            console.log(`✅ Restored ${course.slug}`);
        }
    }

    console.log('Restoration complete.');
}

restore();
