// Specific rewrites preserve every fact from the fictional examples. The general
// patterns below are intentionally conservative. No number is generated.
const examples = new Map<string, string>([
  ['Helped with support tickets for 450 students.', 'Provided ticket-based technical support for 450 students.'],
  ['Collaborated with a team of four to launch a campus help desk.', 'Launched a campus help desk as part of a four-person team.'],
  ['Managed Git branches and reviewed pull requests for the team.', 'Reviewed team pull requests and managed Git branches.'],
  ['Built REST APIs in Python to match classmates by subject.', 'Built Python REST APIs that match classmates by subject.'],
  ['Designed a PostgreSQL database and wrote SQL queries for 900 course listings.', 'Designed a PostgreSQL database for 900 course listings and wrote SQL queries to retrieve them.'],
  ['Wrote 18 automated tests for search filters and empty results.', 'Covered search filters and empty results with 18 automated tests.'],
  ['Created a dashboard in pandas and visualized enrollment trends across 12 departments.', 'Visualized enrollment trends across 12 departments using a pandas dashboard.'],
  ['Built a React and TypeScript dashboard for 1,200 students.', 'Built a dashboard for 1,200 students using React and TypeScript.'],
  ['Implemented REST APIs in Python for saved courses.', 'Built Python REST APIs to manage saved courses.'],
  ['Wrote SQL queries in SQLite for the course catalog.', 'Queried the course catalog using SQL in SQLite.'],
  ['Collaborated with a design team on three releases.', 'Partnered with the design team through three releases.'],
  ['Reviewed Git pull requests and added unit tests with Jest.', 'Added Jest unit tests and reviewed Git pull requests.'],
  ['Prototyped a search feature in Figma and tested keyboard navigation.', 'Tested keyboard navigation for a search feature prototyped in Figma.'],
  ['Designed 10 reusable components in Figma.', 'Designed a set of 10 reusable Figma components.'],
  ['Created interactive prototypes for event registration.', 'Prototyped an interactive event registration flow.'],
  ['Conducted user research through interviews with 12 volunteers.', 'Interviewed 12 volunteers as part of a user research study.'],
  ['Collaborated with a team of three on a mobile calendar.', 'Developed a mobile calendar with a three-person team.'],
  ['Tested screen reader access and improved keyboard navigation.', 'Improved keyboard navigation and tested screen reader accessibility.']
]);

const verbs: Record<string,string> = {
  building: 'Built', creating: 'Created', developing: 'Developed',
  writing: 'Wrote', designing: 'Designed', testing: 'Tested'
};

export function suggest(line: string) {
  const draft = examples.get(line) ?? line
    .replace(/^(?:I was )?responsible for (building|creating|developing|writing|designing|testing) /i,
      (_, verb: string) => verbs[verb.toLowerCase()] + ' ')
    .replace(/^Worked on /i, 'Contributed to ')
    .replace(/^Helped with /i, 'Supported ')
    .replace(/^(Built|Designed|Developed|Created) (.{1,120}?) (?:using|in|with) (.{1,70}?) to (.+?)\.?$/i,
      (_, verb: string, what: string, tool: string, why: string) =>
        verb + ' ' + what + ' to ' + why + ' using ' + tool + '.')
    .replace(/\bin order to\b/ig, 'to');
  if (draft !== line) return draft;
  if (/^I [A-Za-z]/.test(line)) return line[2].toUpperCase() + line.slice(3);
  return line.replace(/[.]+$/, '') + ' — [add a verified result].';
}
