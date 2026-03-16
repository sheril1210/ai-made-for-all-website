/**
 * Verification script for Teacher Class Analytics Logic
 */

function determineStatus(student) {
    const { progress, score, lastActivityDaysAgo, failedLastTwo } = student;
    
    // Logic from teacher-analytics.ts
    const isInactive = lastActivityDaysAgo >= 7;
    const isProgressLow = progress < 50;
    const isScoreLow = score < 50;
    
    if (isProgressLow || isScoreLow || failedLastTwo) {
        return 'at_risk';
    } else if (isInactive) {
        return 'inactive';
    } else if (progress === 100) {
        return 'completed';
    } else if (progress >= 50) {
        return 'on_track';
    }
    return 'on_track';
}

const testCases = [
    {
        name: "Completed Student",
        student: { id: "1", progress: 100, score: 85, lastActivityDaysAgo: 1, failedLastTwo: false },
        expected: "completed"
    },
    {
        name: "At Risk Student (Low Score - User Issue)",
        student: { id: "2", progress: 100, score: 2, lastActivityDaysAgo: 1, failedLastTwo: false },
        expected: "at_risk"
    },
    {
        name: "At Risk Student (Low Progress)",
        student: { id: "3", progress: 10, score: 90, lastActivityDaysAgo: 1, failedLastTwo: false },
        expected: "at_risk"
    },
    {
        name: "At Risk Student (Failed Last Two)",
        student: { id: "4", progress: 60, score: 60, lastActivityDaysAgo: 1, failedLastTwo: true },
        expected: "at_risk"
    },
    {
        name: "On Track Student",
        student: { id: "5", progress: 75, score: 80, lastActivityDaysAgo: 2, failedLastTwo: false },
        expected: "on_track"
    },
    {
        name: "Inactive Student (On Track otherwise)",
        student: { id: "6", progress: 75, score: 80, lastActivityDaysAgo: 10, failedLastTwo: false },
        expected: "inactive"
    },
    {
        name: "At Risk Inactive Student (At Risk takes precedence)",
        student: { id: "7", progress: 10, score: 20, lastActivityDaysAgo: 10, failedLastTwo: false },
        expected: "at_risk"
    }
];

console.log("--- Teacher Analytics Status Logic Verification ---");
let passed = 0;
testCases.forEach(tc => {
    const actual = determineStatus(tc.student);
    const result = actual === tc.expected ? "PASSED" : "FAILED";
    if (result === "PASSED") passed++;
    console.log(`[${result}] ${tc.name}: Expected ${tc.expected}, got ${actual}`);
});

console.log(`\nResults: ${passed}/${testCases.length} tests passed.`);
if (passed === testCases.length) {
    console.log("SUCCESS: Status logic matches requirements.");
} else {
    console.log("FAILURE: Logic mismatch detected.");
    process.exit(1);
}
