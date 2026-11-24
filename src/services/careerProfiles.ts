export type CareerCode =
  | 'software-developer'
  | 'web-developer'
  | 'mobile-developer'
  | 'data-analyst'
  | 'data-scientist'
  | 'systems-analyst'
  | 'it-support'
  | 'cybersecurity-analyst'
  | 'database-administrator'
  | 'network-administrator'
  | 'cloud-engineer';

export type CareerProfile = {
  code: CareerCode;
  title: string;
  family: string;
  coreSkills: string[];
  supportingSkills: string[];
  qualificationKeywords: string[];
};

export const CAREER_PROFILES: CareerProfile[] = [
  {
    code: 'software-developer',
    title: 'Software Developer',
    family: 'Software Development',
    coreSkills: ['Java', 'Python', 'C#', 'C++', 'Object-oriented programming', 'Data structures', 'Algorithms', 'Git', 'Unit testing', 'REST APIs', 'SQL', 'Problem solving'],
    supportingSkills: ['Agile', 'Scrum', 'Docker', 'Linux', 'Code review', 'Debugging', 'CI/CD', 'Spring Boot', '.NET', 'Node.js'],
    qualificationKeywords: ['computer science', 'software engineering', 'information technology', 'informatics', 'computing', 'development'],
  },
  {
    code: 'web-developer',
    title: 'Web Developer',
    family: 'Software Development',
    coreSkills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Angular', 'Vue', 'Node.js', 'REST APIs', 'Git', 'Responsive design', 'Problem solving'],
    supportingSkills: ['Tailwind CSS', 'Bootstrap', 'Webpack', 'Vite', 'Testing', 'Accessibility', 'SEO', 'PHP', 'WordPress', 'Express'],
    qualificationKeywords: ['computer science', 'web development', 'information technology', 'multimedia', 'computing', 'software', 'informatics'],
  },
  {
    code: 'mobile-developer',
    title: 'Mobile Application Developer',
    family: 'Software Development',
    coreSkills: ['Kotlin', 'Java', 'Swift', 'Flutter', 'React Native', 'Android', 'iOS', 'REST APIs', 'Git', 'Mobile UI design', 'Problem solving'],
    supportingSkills: ['Firebase', 'SQLite', 'App store publishing', 'Testing', 'Dart', 'Material Design', 'Xamarin'],
    qualificationKeywords: ['computer science', 'software development', 'mobile', 'information technology', 'computing'],
  },
  {
    code: 'data-analyst',
    title: 'Data Analyst',
    family: 'Data and Analytics',
    coreSkills: ['SQL', 'Excel', 'Python', 'Statistics', 'Data visualisation', 'Power BI', 'Tableau', 'Data cleaning', 'Reporting', 'Communication', 'Critical thinking'],
    supportingSkills: ['R', 'Pandas', 'Dashboards', 'ETL basics', 'Presentations', 'Business understanding', 'Spreadsheets'],
    qualificationKeywords: ['information systems', 'statistics', 'data science', 'computer science', 'analytics', 'business', 'economics'],
  },
  {
    code: 'data-scientist',
    title: 'Data Scientist',
    family: 'Data and Analytics',
    coreSkills: ['Python', 'R', 'SQL', 'Machine learning', 'Statistics', 'Data cleaning', 'Pandas', 'Data visualisation', 'Critical thinking', 'Research'],
    supportingSkills: ['TensorFlow', 'scikit-learn', 'Deep learning', 'NLP', 'Jupyter', 'Cloud platforms', 'Mathematics'],
    qualificationKeywords: ['data science', 'statistics', 'computer science', 'mathematics', 'analytics', 'artificial intelligence'],
  },
  {
    code: 'systems-analyst',
    title: 'Systems Analyst',
    family: 'Business and Systems Analysis',
    coreSkills: ['Requirements gathering', 'Process mapping', 'SQL', 'Communication', 'Documentation', 'Stakeholder management', 'Agile', 'Problem solving', 'Critical thinking'],
    supportingSkills: ['UML', 'BPMN', 'Jira', 'Testing', 'Business cases', 'Data flow diagrams', 'Facilitation'],
    qualificationKeywords: ['information systems', 'business analysis', 'computer science', 'information technology', 'business'],
  },
  {
    coreSkills: ['Troubleshooting', 'Windows', 'Linux', 'Active Directory', 'Ticketing systems', 'Customer service', 'Networking basics', 'Hardware', 'Communication', 'Documentation'],
    family: 'Support and Operations',
    code: 'it-support',
    qualificationKeywords: ['information technology', 'computer science', 'technical support', 'computing', 'networking'],
    supportingSkills: ['Microsoft 365', 'Remote support tools', 'Windows Server', 'PowerShell', 'Asset management', 'Knowledge base writing'],
    title: 'IT Support Specialist',
  },
  {
    code: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    family: 'Security',
    coreSkills: ['Network security', 'Linux', 'Vulnerability assessment', 'Security testing', 'Firewalls', 'Incident response', 'SIEM', 'Networking', 'Risk analysis', 'Documentation'],
    supportingSkills: ['Penetration testing', 'Wireshark', 'Kali Linux', 'ISO 27001', 'Cryptography', 'Identity and access management', 'Compliance'],
    qualificationKeywords: ['cybersecurity', 'cyber security', 'information security', 'computer science', 'networking', 'information technology'],
  },
  {
    code: 'database-administrator',
    title: 'Database Administrator',
    family: 'Data and Analytics',
    coreSkills: ['SQL', 'PostgreSQL', 'MySQL', 'Oracle', 'SQL Server', 'Backup and recovery', 'Performance tuning', 'Security', 'Scripting', 'Documentation'],
    supportingSkills: ['MongoDB', 'MongoDB administration', 'Replication', 'Indexing', 'Linux', 'Cloud databases', 'Monitoring'],
    qualificationKeywords: ['computer science', 'information technology', 'information systems', 'database', 'computing'],
  },
  {
    code: 'network-administrator',
    title: 'Network Administrator',
    family: 'Infrastructure',
    coreSkills: ['TCP/IP', 'Routing', 'Switching', 'Firewalls', 'Cisco', 'Linux', 'Network troubleshooting', 'Monitoring', 'DNS', 'DHCP'],
    supportingSkills: ['VLANs', 'VPN', 'Wireless networks', 'Packet analysis', 'Network documentation', 'CompTIA Network+'],
    qualificationKeywords: ['networking', 'information technology', 'computer science', 'telecommunications', 'computing'],
  },
  {
    code: 'cloud-engineer',
    title: 'Cloud Engineer',
    family: 'Infrastructure',
    coreSkills: ['AWS', 'Azure', 'Linux', 'Docker', 'Kubernetes', 'CI/CD', 'Infrastructure as code', 'Terraform', 'Networking', 'Scripting', 'Python'],
    supportingSkills: ['Git', 'Monitoring', 'Bash', 'Ansible', 'Jenkins', 'Serverless', 'Cloud security'],
    qualificationKeywords: ['computer science', 'information technology', 'cloud computing', 'computing', 'software', 'networking'],
  },
];

export const careerByCode = (code: CareerCode): CareerProfile =>
  CAREER_PROFILES.find((career) => career.code === code) ?? CAREER_PROFILES[0];
