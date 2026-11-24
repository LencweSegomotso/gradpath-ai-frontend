// Curated catalogue of verified learning resources and certifications.
// URLs point to stable provider pages; never fabricate deep links.

export type ResourceKind = 'Tutorial' | 'Course' | 'Practice' | 'Documentation';
export type ResourceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LearningResource = {
  name: string;
  provider: string;
  description: string;
  type: ResourceKind;
  level?: ResourceLevel;
  url: string;
  free: boolean;
};

export type Certification = {
  name: string;
  organisation: string;
  skillsValidated: string[];
  careerPaths: string[];
  url: string;
  prepUrl: string;
  category: 'Course completion certificate' | 'Skills assessment certificate' | 'Vendor certification' | 'Professional certification';
  pricing: 'Free' | 'Paid' | 'Check provider for current pricing';
  prerequisites?: string;
};

const w3 = (path: string) => `https://www.w3schools.com${path}`;
const gfg = (path: string) => `https://www.geeksforgeeks.org${path}`;
const fcc = (path: string) => `https://www.freecodecamp.org${path}`;
const msLearn = (path: string) => `https://learn.microsoft.com${path}`;

export const LEARNING_RESOURCES: Record<string, LearningResource[]> = {
  python: [
    { name: 'Python Tutorial', provider: 'W3Schools', description: 'Beginner-friendly Python tutorials with an online editor and exercises.', type: 'Tutorial', level: 'Beginner', url: w3('/python/'), free: true },
    { name: 'Python Programming Language', provider: 'GeeksforGeeks', description: 'Structured Python tutorials covering basics to advanced topics with examples.', type: 'Tutorial', level: 'Beginner', url: gfg('/python-programming-language/'), free: true },
    { name: 'Scientific Computing with Python', provider: 'freeCodeCamp', description: 'Project-based curriculum covering Python fundamentals; free verified certification on completion.', type: 'Course', level: 'Beginner', url: fcc('/learn/scientific-computing-with-python/'), free: true },
  ],
  java: [
    { name: 'Java Tutorial', provider: 'W3Schools', description: 'Core Java syntax and concepts with hands-on examples.', type: 'Tutorial', level: 'Beginner', url: w3('/java/'), free: true },
    { name: 'Java Programming Language', provider: 'GeeksforGeeks', description: 'Comprehensive Java tutorials from fundamentals to collections and concurrency.', type: 'Tutorial', url: gfg('/java/'), free: true },
    { name: 'Java Learning Resources', provider: 'Oracle University', description: 'Official Oracle Java learning paths and training.', type: 'Course', url: 'https://education.oracle.com/java', free: false },
  ],
  sql: [
    { name: 'SQL Tutorial', provider: 'W3Schools', description: 'Interactive SQL tutorial covering queries, joins and aggregation.', type: 'Tutorial', level: 'Beginner', url: w3('/sql/'), free: true },
    { name: 'SQL Tutorial', provider: 'GeeksforGeeks', description: 'SQL from basics to advanced queries with practice questions.', type: 'Tutorial', url: gfg('/sql-tutorial/'), free: true },
    { name: 'Oracle Database Learning', provider: 'Oracle University', description: 'Official Oracle Database training and SQL learning paths.', type: 'Course', url: 'https://education.oracle.com/database', free: false },
  ],
  javascript: [
    { name: 'JavaScript Tutorial', provider: 'W3Schools', description: 'JavaScript fundamentals with an interactive online editor.', type: 'Tutorial', level: 'Beginner', url: w3('/js/'), free: true },
    { name: 'JavaScript Algorithms and Data Structures', provider: 'freeCodeCamp', description: 'Project-based JavaScript curriculum; free verified certification on completion.', type: 'Course', level: 'Beginner', url: fcc('/learn/javascript-algorithms-and-data-structures/'), free: true },
    { name: 'Web Development Tutorials', provider: 'GeeksforGeeks', description: 'JavaScript and web development guides from basics to frameworks.', type: 'Tutorial', url: gfg('/web-tech/'), free: true },
  ],
  react: [
    { name: 'React Tutorial', provider: 'W3Schools', description: 'Learn React components, props, state and hooks with examples.', type: 'Tutorial', level: 'Beginner', url: w3('/react/'), free: true },
    { name: 'Front End Development Libraries', provider: 'freeCodeCamp', description: 'Covers React and other front-end libraries; free verified certification on completion.', type: 'Course', level: 'Intermediate', url: fcc('/learn/front-end-development-libraries/'), free: true },
  ],
  'html & css': [
    { name: 'HTML Tutorial', provider: 'W3Schools', description: 'HTML structure, semantics and forms with an online editor.', type: 'Tutorial', level: 'Beginner', url: w3('/html/'), free: true },
    { name: 'CSS Tutorial', provider: 'W3Schools', description: 'Styling, layout and responsive design fundamentals.', type: 'Tutorial', level: 'Beginner', url: w3('/css/'), free: true },
    { name: 'Responsive Web Design', provider: 'freeCodeCamp', description: 'HTML and CSS project-based curriculum; free verified certification on completion.', type: 'Course', level: 'Beginner', url: fcc('/learn/2022/responsive-web-design/'), free: true },
  ],
  'data structures': [
    { name: 'Data Structures and Algorithms', provider: 'GeeksforGeeks', description: 'Comprehensive DSA tutorials with practice problems and interview prep.', type: 'Practice', level: 'Intermediate', url: gfg('/data-structures/'), free: true },
    { name: 'JavaScript Algorithms and Data Structures', provider: 'freeCodeCamp', description: 'Practise algorithms and data structures through projects.', type: 'Practice', level: 'Intermediate', url: fcc('/learn/javascript-algorithms-and-data-structures/'), free: true },
  ],
  algorithms: [
    { name: 'Algorithms Tutorial', provider: 'GeeksforGeeks', description: 'Sorting, searching, graphs and dynamic programming with worked examples.', type: 'Practice', level: 'Intermediate', url: gfg('/fundamentals-of-algorithms/'), free: true },
  ],
  'rest apis': [
    { name: 'REST API Tutorial', provider: 'GeeksforGeeks', description: 'REST principles, HTTP methods and API design with examples.', type: 'Tutorial', level: 'Intermediate', url: gfg('/what-is-rest-api/'), free: true },
    { name: 'Build a REST API with Node.js and Express', provider: 'freeCodeCamp', description: 'Guided project for building and testing a REST API.', type: 'Course', level: 'Intermediate', url: fcc('/learn/back-end-development-and-apis/'), free: true },
  ],
  git: [
    { name: 'Git Tutorial', provider: 'W3Schools', description: 'Git essentials: commits, branches, merging and remote workflows.', type: 'Tutorial', level: 'Beginner', url: w3('/git/'), free: true },
    { name: 'Learn Git and GitHub', provider: 'Microsoft Learn', description: 'Official Microsoft Learn modules on version control with Git.', type: 'Course', level: 'Beginner', url: msLearn('/training/paths/'), free: true },
  ],
  networking: [
    { name: 'Networking Essentials', provider: 'Cisco Networking Academy', description: 'Cisco networking fundamentals course with hands-on labs.', type: 'Course', level: 'Beginner', url: 'https://www.netacad.com/courses/networking-essentials', free: true },
    { name: 'Networking on Microsoft Azure', provider: 'Microsoft Learn', description: 'Cloud networking concepts and services on Azure.', type: 'Course', url: msLearn('/training/browse/?products=azure&subjects=networking'), free: true },
  ],
  'network security': [
    { name: 'Introduction to Cybersecurity', provider: 'Cisco Networking Academy', description: 'Cisco course covering security concepts, threats and protection.', type: 'Course', level: 'Beginner', url: 'https://www.netacad.com/courses/introduction-to-cybersecurity', free: true },
    { name: 'Security, Compliance and Identity Fundamentals', provider: 'Microsoft Learn', description: 'Microsoft fundamentals learning path for security concepts.', type: 'Course', level: 'Beginner', url: msLearn('/training/paths/describe-concepts-of-security-compliance-identity/'), free: true },
  ],
  cloud: [
    { name: 'AWS Skill Builder', provider: 'AWS', description: 'Official AWS digital training with free foundational courses.', type: 'Course', url: 'https://skillbuilder.aws/', free: true },
    { name: 'Microsoft Azure Fundamentals', provider: 'Microsoft Learn', description: 'Azure concepts, services, security and pricing basics.', type: 'Course', level: 'Beginner', url: msLearn('/training/paths/azure-fundamentals/'), free: true },
    { name: 'Oracle Cloud Learning', provider: 'Oracle University', description: 'Official Oracle Cloud Infrastructure training.', type: 'Course', url: 'https://education.oracle.com/cloud', free: false },
  ],
};

// Career-wide providers shown when a skill has no specific entry above.
const PROVIDER_DIRECTORY: LearningResource[] = [
  { name: 'W3Schools', provider: 'W3Schools', description: 'Free tutorials and references for web and programming topics.', type: 'Tutorial', url: 'https://www.w3schools.com/', free: true },
  { name: 'GeeksforGeeks', provider: 'GeeksforGeeks', description: 'Computer science tutorials, practice problems and interview preparation.', type: 'Practice', url: 'https://www.geeksforgeeks.org/', free: true },
  { name: 'freeCodeCamp', provider: 'freeCodeCamp', description: 'Free project-based curricula with verified certifications.', type: 'Course', url: 'https://www.freecodecamp.org/learn', free: true },
  { name: 'Microsoft Learn', provider: 'Microsoft', description: 'Free Microsoft training paths for cloud, development and security.', type: 'Course', url: 'https://learn.microsoft.com/training/', free: true },
  { name: 'AWS Skill Builder', provider: 'AWS', description: 'AWS official digital training, from cloud fundamentals to specialisations.', type: 'Course', url: 'https://skillbuilder.aws/', free: true },
  { name: 'Cisco Networking Academy', provider: 'Cisco', description: 'Networking and cybersecurity courses with hands-on labs.', type: 'Course', url: 'https://www.netacad.com/', free: true },
  { name: 'Oracle University', provider: 'Oracle', description: 'Official Oracle training for Java, databases and cloud.', type: 'Course', url: 'https://education.oracle.com/', free: false },
];

export function resourcesForSkill(skill: string): LearningResource[] {
  const key = skill.toLowerCase().trim();
  const specific = LEARNING_RESOURCES[key] ?? [];
  if (specific.length) return specific;
  // Partial matches: "Object-oriented programming" inside Java, "Data visualisation" etc.
  const partial = Object.entries(LEARNING_RESOURCES).find(([name]) => key.includes(name) || name.includes(key));
  return partial ? partial[1] : PROVIDER_DIRECTORY.slice(0, 4);
}

export const allProviders = PROVIDER_DIRECTORY;

const FCC_CERTS: Certification[] = [
  { name: 'Responsive Web Design', organisation: 'freeCodeCamp', skillsValidated: ['HTML', 'CSS', 'Responsive design'], careerPaths: ['Web Developer'], url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', prepUrl: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', category: 'Course completion certificate', pricing: 'Free' },
  { name: 'JavaScript Algorithms and Data Structures', organisation: 'freeCodeCamp', skillsValidated: ['JavaScript', 'Data structures', 'Algorithms'], careerPaths: ['Software Developer', 'Web Developer'], url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', prepUrl: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', category: 'Course completion certificate', pricing: 'Free' },
  { name: 'Front End Development Libraries', organisation: 'freeCodeCamp', skillsValidated: ['React', 'JavaScript'], careerPaths: ['Web Developer'], url: 'https://www.freecodecamp.org/learn/front-end-development-libraries/', prepUrl: 'https://www.freecodecamp.org/learn/front-end-development-libraries/', category: 'Course completion certificate', pricing: 'Free' },
  { name: 'Back End Development and APIs', organisation: 'freeCodeCamp', skillsValidated: ['REST APIs', 'Node.js'], careerPaths: ['Software Developer'], url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', prepUrl: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', category: 'Course completion certificate', pricing: 'Free' },
  { name: 'Scientific Computing with Python', organisation: 'freeCodeCamp', skillsValidated: ['Python'], careerPaths: ['Data Analyst', 'Data Scientist', 'Software Developer'], url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', prepUrl: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', category: 'Course completion certificate', pricing: 'Free' },
];

export const CERTIFICATIONS: Certification[] = [
  { name: 'JavaScript Developer Certificate', organisation: 'W3Schools', skillsValidated: ['JavaScript'], careerPaths: ['Software Developer', 'Web Developer'], url: 'https://www.w3schools.com/cert/cert_javascript.asp', prepUrl: w3('/js/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  { name: 'Python Certificate', organisation: 'W3Schools', skillsValidated: ['Python'], careerPaths: ['Software Developer', 'Data Analyst'], url: 'https://www.w3schools.com/python/python_exam.asp', prepUrl: w3('/python/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  { name: 'SQL Certificate', organisation: 'W3Schools', skillsValidated: ['SQL'], careerPaths: ['Data Analyst', 'Database Administrator'], url: 'https://www.w3schools.com/sql/sql_exam.asp', prepUrl: w3('/sql/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  { name: 'Java Certificate', organisation: 'W3Schools', skillsValidated: ['Java'], careerPaths: ['Software Developer'], url: 'https://www.w3schools.com/java/java_exam.asp', prepUrl: w3('/java/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  { name: 'React Certificate', organisation: 'W3Schools', skillsValidated: ['React'], careerPaths: ['Web Developer'], url: 'https://www.w3schools.com/react/react_exam.asp', prepUrl: w3('/react/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  { name: 'HTML Certificate', organisation: 'W3Schools', skillsValidated: ['HTML', 'CSS'], careerPaths: ['Web Developer'], url: 'https://www.w3schools.com/cert/cert_html.asp', prepUrl: w3('/html/'), category: 'Skills assessment certificate', pricing: 'Paid' },
  ...FCC_CERTS,
  { name: 'Azure Fundamentals (AZ-900)', organisation: 'Microsoft', skillsValidated: ['Cloud computing', 'Azure'], careerPaths: ['Cloud Engineer'], url: 'https://learn.microsoft.com/credentials/certifications/azure-fundamentals/', prepUrl: msLearn('/training/paths/azure-fundamentals/'), category: 'Vendor certification', pricing: 'Paid', prerequisites: 'None — entry level' },
  { name: 'AWS Certified Cloud Practitioner', organisation: 'AWS', skillsValidated: ['Cloud computing', 'AWS'], careerPaths: ['Cloud Engineer'], url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/', prepUrl: 'https://skillbuilder.aws/', category: 'Vendor certification', pricing: 'Paid' },
  { name: 'Cisco Certified Support Technician (CCST) Networking', organisation: 'Cisco', skillsValidated: ['Networking', 'Troubleshooting'], careerPaths: ['Network Administrator', 'IT Support Specialist'], url: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/support-technician/index.html', prepUrl: 'https://www.netacad.com/', category: 'Vendor certification', pricing: 'Paid' },
  { name: 'Cisco Certified Network Associate (CCNA)', organisation: 'Cisco', skillsValidated: ['Networking', 'Routing', 'Switching', 'Network security'], careerPaths: ['Network Administrator'], url: 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/ccna/index.html', prepUrl: 'https://www.netacad.com/', category: 'Professional certification', pricing: 'Paid' },
  { name: 'Java SE Developer Certification', organisation: 'Oracle', skillsValidated: ['Java'], careerPaths: ['Software Developer'], url: 'https://education.oracle.com/java-se-developer', prepUrl: 'https://education.oracle.com/java', category: 'Professional certification', pricing: 'Paid' },
  { name: 'Oracle Database SQL Certification', organisation: 'Oracle', skillsValidated: ['SQL', 'Oracle'], careerPaths: ['Database Administrator', 'Data Analyst'], url: 'https://education.oracle.com/database', prepUrl: 'https://education.oracle.com/database', category: 'Professional certification', pricing: 'Paid' },
];

export type CertStatus = 'Planned' | 'In progress' | 'Completed';
export type CertificationRecord = { certificationName: string; organisation: string; status: CertStatus; completedAt?: string; verificationUrl?: string; proofUrl?: string };
