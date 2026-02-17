
// Simulate dreyfus-service.ts logic

const mockProgression = {
    user_id: '72174037-b738-45d5-9fd9-9fd3ad8a2fe2',
    current_stage: 'intermediate',
    beginner_courses_completed: 2,
    intermediate_courses_completed: 1,
    competent_courses_completed: 0,
    proficient_courses_completed: 0,
    expert_courses_completed: 0,
    beginner_assessments_passed: 4,
    intermediate_assessments_passed: 0,
    competent_assessments_passed: 0,
    proficient_assessments_passed: 0,
    expert_assessments_passed: 0,
    total_assessments_passed: 4,
};

const mockRequirements = {
    beginner: { required_courses: 1, required_assessments: 2, next_stage: 'intermediate' },
    intermediate: { required_courses: 2, required_assessments: 4, next_stage: 'competent' },
    competent: { required_courses: 2, required_assessments: 6, next_stage: 'proficient' },
};

function getStageRequirements(stage) {
    return mockRequirements[stage];
}

async function getProgressionMetrics(progression) {
    // Fetch requirements for the CURRENT stage
    const currentRequirements = getStageRequirements(progression.current_stage);

    if (!currentRequirements) return null;

    if (!currentRequirements.next_stage) {
        return { /* ... expert ... */ };
    }

    // Get counts specific to the CURRENT stage
    let coursesCompleted = 0;
    let assessmentsPassed = 0;

    switch (progression.current_stage) {
        case 'beginner':
            coursesCompleted = progression.beginner_courses_completed;
            assessmentsPassed = progression.beginner_assessments_passed;
            break;
        case 'intermediate':
            coursesCompleted = progression.intermediate_courses_completed;
            assessmentsPassed = progression.intermediate_assessments_passed;
            break;
        case 'competent':
            coursesCompleted = progression.competent_courses_completed;
            assessmentsPassed = progression.competent_assessments_passed;
            break;
        // ...
    }

    const coursesNeeded = currentRequirements.required_courses;
    const assessmentsNeeded = currentRequirements.required_assessments;

    return {
        current_stage: progression.current_stage,
        assessments_passed: assessmentsPassed,
        requirements: {
            assessments_needed: assessmentsNeeded,
        },
    };
}

getProgressionMetrics(mockProgression).then(metrics => {
    console.log('Metrics Result:');
    console.log(`Assessments Passed: ${metrics.assessments_passed}`);
    console.log(`Assessments Needed: ${metrics.requirements.assessments_needed}`);

    if (metrics.assessments_passed === 0 && metrics.requirements.assessments_needed === 4) {
        console.log('✅ Correct Logic: 0 / 4');
    } else {
        console.log(`❌ Incorrect Logic: ${metrics.assessments_passed} / ${metrics.requirements.assessments_needed}`);
    }
});
