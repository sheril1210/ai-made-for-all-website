const fs = require('fs');
const path = require('path');

// Configuration
const epicsDir = 'G:\\git\\ai-made-for-all\\docs\\epics';
const epicFiles = [
  'epic-04-module-delivery-navigation.md',
  'epic-05-assessment-grading.md',
  'epic-06-dreyfus-certificate-system.md',
  'epic-07-qa-peer-learning.md',
  'epic-08-teacher-resources.md',
  'epic-09-multi-role-analytics.md',
  'epic-10-accessibility-compliance.md',
  'epic-11-performance-production.md'
];

function splitEpic(epicFilePath) {
  const epicContent = fs.readFileSync(epicFilePath, 'utf8');
  const epicFileName = path.basename(epicFilePath, '.md');
  const epicNumber = epicFileName.match(/epic-(\d+)/)[1];
  const outputDir = path.join(epicsDir, `epic-${epicNumber}`);

  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Split by story headers
  const storyPattern = /^## Story \d+\.\d+:/gm;
  const matches = [...epicContent.matchAll(storyPattern)];

  if (matches.length === 0) {
    console.log(`No stories found in ${epicFileName}`);
    return 0;
  }

  let storiesCreated = 0;

  for (let i = 0; i < matches.length; i++) {
    const startIndex = matches[i].index;
    const endIndex = i < matches.length - 1 ? matches[i + 1].index : epicContent.indexOf('\n## Epic', startIndex);
    const storyContent = epicContent.slice(startIndex, endIndex > 0 ? endIndex : undefined).trim();

    // Extract story number and title
    const storyMatch = storyContent.match(/^## Story (\d+\.\d+): (.+)$/m);
    if (!storyMatch) continue;

    const [, storyNum, storyTitle] = storyMatch;
    const [epicNum, storySeq] = storyNum.split('.');

    // Create filename
    const filename = `story-${storyNum}-${storyTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.md`;
    const filepath = path.join(outputDir, filename);

    // Add epic header to story content
    const fileContent = `# ${storyMatch[0].replace('## ', '')}

**Epic:** Epic ${epicNum} - ${getEpicName(epicNum)}

${storyContent.replace(storyMatch[0], '').trim()}
`;

    fs.writeFileSync(filepath, fileContent, 'utf8');
    storiesCreated++;
  }

  return storiesCreated;
}

function getEpicName(num) {
  const names = {
    '4': 'Learning Module Delivery & Navigation',
    '5': 'Assessment System & Grading',
    '6': 'Dreyfus Progression & Certificate System',
    '7': 'Course-Level Q&A & Peer Learning',
    '8': 'Teacher Resources & Class Management',
    '9': 'Multi-Role Analytics & Reporting',
    '10': 'Accessibility & Compliance Features',
    '11': 'Performance & Production Readiness'
  };
  return names[num] || 'Unknown Epic';
}

// Process all epic files
let totalStories = 0;
epicFiles.forEach(filename => {
  const filepath = path.join(epicsDir, filename);
  if (fs.existsSync(filepath)) {
    console.log(`Processing ${filename}...`);
    const count = splitEpic(filepath);
    console.log(`  Created ${count} story files`);
    totalStories += count;
  } else {
    console.log(`File not found: ${filepath}`);
  }
});

console.log(`\nTotal: ${totalStories} story files created across ${epicFiles.length} epics`);
