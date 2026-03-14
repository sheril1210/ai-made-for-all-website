import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const samplePlans = [
  {
    title: 'Introduction to AI Ethics',
    description: 'Explore the fundamental ethical considerations in artificial intelligence, from bias in algorithms to the impact on privacy.',
    subject: 'AI Ethics',
    age_group: ['14-17', '18-22'],
    dreyfus_stage: 'beginner',
    duration_minutes: 45,
    learning_objectives: ['Define AI ethics', 'Identify examples of algorithmic bias', 'Discuss privacy concerns in AI'],
    procedure: '# Introduction\nDiscuss what ethics means...\n# Activity\nGroup discussion on real-world cases...',
    status: 'published'
  },
  {
    title: 'Machine Learning Basics: Classification',
    description: 'A hands-on introduction to classification algorithms. Students will learn how machines distinguish between different types of data.',
    subject: 'Machine Learning',
    age_group: ['10-13', '14-17'],
    dreyfus_stage: 'intermediate',
    duration_minutes: 60,
    learning_objectives: ['Understand what classification is', 'Identify common classification algorithms', 'Build a simple model'],
    procedure: '# Setup\nPrepare the datasets...\n# Steps\n1. Explain the concept\n2. Demo the tool...',
    status: 'published'
  },
  {
    title: 'Data Science for Social Good',
    description: 'Learn how data science can be used to solve pressing social issues, from healthcare access to environmental sustainability.',
    subject: 'Data Science',
    age_group: ['18-22'],
    dreyfus_stage: 'competent',
    duration_minutes: 90,
    learning_objectives: ['Identify social issues solvable by data', 'Analyze relevant datasets', 'Propose a data-driven solution'],
    procedure: '# Case Study\nAnalyze the Clean Water project...\n# Project\nWork on a dataset of choice...',
    status: 'published'
  },
  {
    title: 'AI Fundamentals: What is a Neural Network?',
    description: 'Demystify the core concept behind modern AI. A simple, visual explanation of how neural networks mimic the human brain.',
    subject: 'AI Fundamentals',
    age_group: ['10-13'],
    dreyfus_stage: 'beginner',
    duration_minutes: 30,
    learning_objectives: ['Explain the structure of a neuron', 'Understand layers in a network', 'Visualize information flow'],
    procedure: '# Hook\nShow the "cat vs dog" example...\n# Lesson\nDraw a simple network on the board...',
    status: 'published'
  },
  {
    title: 'Robotics and AI Integration',
    description: 'Advanced course on integrating AI algorithms with physical robotic systems for autonomous navigation and task execution.',
    subject: 'Robotics',
    age_group: ['18-22'],
    dreyfus_stage: 'expert',
    duration_minutes: 120,
    learning_objectives: ['Configure sensor feedback loops', 'Implement pathfinding algorithms', 'Optimize for real-time control'],
    procedure: '# Lab\nConnect to the robot...\n# Challenge\nNavigate the obstacle course autonomously...',
    status: 'published'
  },
  {
      title: 'Generative AI in Modern Art',
      description: 'Discover how generative models like GANs and Diffusion models are transforming the creative landscape.',
      subject: 'AI Fundamentals',
      age_group: ['14-17'],
      dreyfus_stage: 'intermediate',
      duration_minutes: 50,
      learning_objectives: ['Understand GAN architecture', 'Explore prompt engineering', 'Discuss ownership of AI art'],
      procedure: '# Explore\nLook at AI-generated masterpieces...\n# Create\nGenerate art using various prompts...',
      status: 'published'
  }
]

async function seed() {
  console.log('Seeding sample lesson plans...')
  
  const { data, error } = await supabase
    .from('lesson_plans')
    .insert(samplePlans)
    .select()
    
  if (error) {
    console.error('Error seeding:', error)
    return
  }
  
  console.log(`Successfully seeded ${data?.length} lesson plans.`)
}

seed()
