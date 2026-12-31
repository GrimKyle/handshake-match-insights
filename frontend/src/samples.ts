export type Resume = {
  id: string;
  name: string;
  text: string;
  original?: boolean;
};

export const samples: Resume[] = [{
  id: 'sam',
  name: 'Sam_Rivera_Resume.pdf',
  original: true,
  text: `Sam Rivera
EDUCATION
Pine Coast University | B.S. Computer Science | Junior
Expected graduation: December 2028
Available to work onsite in San Francisco, CA

EXPERIENCE
Campus IT Assistant | Student Technology Center
• Helped with support tickets for 450 students.
• Collaborated with a team of four to launch a campus help desk.
• Managed Git branches and reviewed pull requests for the team.

PROJECTS
Study group finder
• Built REST APIs in Python to match classmates by subject.
• Designed a PostgreSQL database and wrote SQL queries for 900 course listings.
• Wrote 18 automated tests for search filters and empty results.

Course explorer
• Created a dashboard in pandas and visualized enrollment trends across 12 departments.
SKILLS
Python, JavaScript, SQL, Git, pandas`
}, {
  id: 'lee',
  name: 'Lee_Chen_Engineering.pdf',
  original: true,
  text: `Lee Chen
EDUCATION
North Point College | B.S. Software Engineering | Senior
Expected graduation: May 2027
Open to relocating to San Francisco, CA

EXPERIENCE
Web Development Intern | Moonseed Studios
• Built a React and TypeScript dashboard for 1,200 students.
• Implemented REST APIs in Python for saved courses.
• Wrote SQL queries in SQLite for the course catalog.
• Collaborated with a design team on three releases.
• Reviewed Git pull requests and added unit tests with Jest.
PROJECTS
• Prototyped a search feature in Figma and tested keyboard navigation.
SKILLS
React, TypeScript, Git, Python, JavaScript, SQL`
}, {
  id: 'nia',
  name: 'Nia_Patel_Design.pdf',
  original: true,
  text: `Nia Patel
EDUCATION
Redwood Institute | B.A. Design | Junior
Expected graduation: May 2028
Available for remote roles

PROJECTS
Community calendar
• Designed 10 reusable components in Figma.
• Created interactive prototypes for event registration.
• Conducted user research through interviews with 12 volunteers.
• Collaborated with a team of three on a mobile calendar.
• Tested screen reader access and improved keyboard navigation.
SKILLS
Figma, HTML, CSS, Python`
}];
