// All jobs and students in this demonstration are fictional.
// The data model is deliberately small. Editing the role here updates the
// listing, priorities, simulator and API together.

export const skills = {
  python: ['Python', 'Write a script to validate a CSV file and report malformed rows.'],
  api: ['REST APIs', 'Create a search endpoint with pagination. Test invalid requests and document one example response.'],
  sql: ['SQL', 'Model students and jobs in SQLite. Write a join that returns saved listings for one student.'],
  react: ['React', 'Build a reusable job card and a saved-jobs view. Show how state changes when someone saves a role.'],
  typescript: ['TypeScript', 'Type the job and student objects. Handle a missing graduation date without using any.'],
  team: ['Teamwork', 'Explain what you owned in a team project and whose feedback changed your implementation.'],
  git: ['Git', 'Use a feature branch, open a pull request and describe the review feedback you addressed.'],
  testing: ['Automated testing', 'Add tests for a successful request, invalid input and an empty result.'],
  ml: ['Machine learning', 'Compare a classifier with a baseline on held-out data and explain one error.'],
  charts: ['Data visualization', 'Build a chart that answers a question about application activity. State what a student can learn from it.'],
  stats: ['Statistics', 'Compare two search variants and report uncertainty alongside the result.'],
  pandas: ['pandas', 'Clean a small fictional dataset and show how you handle duplicates and missing values.'],
  figma: ['Figma', 'Create a job card component with saved, unsaved and keyboard focus states.'],
  research: ['User research', 'Write a short interview guide and summarize the recurring themes using fictional notes.'],
  design: ['Prototyping', 'Create a clickable path from a search result to a saved job, including an empty state.'],
  a11y: ['Accessibility', 'Test a form with a keyboard and a screen reader. Document what changed.']
} as const;

export type Skill = keyof typeof skills;

export type Job = {
  id: string;
  company: string;
  industry: string;
  title: string;
  pay: number;
  place: string;
  mode: string;
  deadline: string;
  dates: string;
  graduation: [number, number];
  fields: string[];
  year?: string[];
  workAuth?: boolean;
  summary: string;
  duties: string[];
  weights: [Skill, number][];
};

export const jobs: Job[] = [{
  id: 'orbit',
  company: 'Orbit Labs',
  industry: 'Internet & Software',
  title: 'Software Engineer Intern',
  pay: 49,
  place: 'San Francisco, CA',
  mode: 'Onsite',
  deadline: 'May 31, 2027',
  dates: 'June 7 – August 27, 2027',
  graduation: [202703, 202805],
  fields: ['Computer Science', 'Computer Engineering', 'Software Engineering'],
  year: ['Junior', 'Senior'],
  summary: 'Help students discover their first career opportunities. You’ll build features for our job search experience, from the first result a student sees to the moment they save a job.',
  duties: ['Build accessible job search interfaces using React and TypeScript.', 'Develop REST APIs in Python and work with SQL databases.', 'Collaborate with designers and engineers, review changes in Git and write automated tests.'],
  weights: [['python', 18], ['api', 16], ['sql', 14], ['react', 14], ['team', 12], ['testing', 10], ['typescript', 8], ['git', 8]]
}, {
  id: 'fern',
  company: 'Fern Analytics',
  industry: 'Data & Analytics',
  title: 'Data Science Intern',
  pay: 42,
  place: 'Seattle, WA',
  mode: 'Hybrid',
  deadline: 'April 12, 2027',
  dates: 'June 14 – September 3, 2027',
  graduation: [202705, 202912],
  fields: ['Computer Science', 'Statistics', 'Data Science', 'Mathematics'],
  workAuth: true,
  summary: 'Use fictional marketplace data to understand what makes search results useful. Work with a product analyst and a data scientist to design and share an experiment.',
  duties: ['Clean data in Python, pandas and SQL.', 'Evaluate machine learning models and use statistics to measure experiments.', 'Share a visualization with your project team.'],
  weights: [['python', 20], ['sql', 16], ['ml', 16], ['pandas', 14], ['stats', 12], ['charts', 12], ['team', 10]]
}, {
  id: 'play',
  company: 'Playform',
  industry: 'Design & Technology',
  title: 'Product Design Intern',
  pay: 38,
  place: 'United States',
  mode: 'Remote',
  deadline: 'March 30, 2027',
  dates: 'June 7 – August 13, 2027',
  graduation: [202701, 202912],
  fields: ['Design', 'Human-Computer Interaction', 'Computer Science'],
  summary: 'Design a clearer way for students to track their applications. Work alongside a researcher and a frontend engineer to test new ideas.',
  duties: ['Create prototypes and components in Figma.', 'Turn user research into actionable changes.', 'Review accessibility with your engineering team.'],
  weights: [['figma', 25], ['design', 25], ['research', 20], ['a11y', 15], ['team', 15]]
}];

export const month = (n: number) => new Date(Date.UTC(Math.floor(n / 100), n % 100 - 1, 1)).toLocaleDateString('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});

export function windowLabel(job: Job) {
  return job.graduation.map(month).join(' – ');
}
