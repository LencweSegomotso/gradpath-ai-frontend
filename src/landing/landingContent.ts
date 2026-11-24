import { Brain, ClipboardCheck, Compass, FileSearch, GitCompare, MessagesSquare, Route, TrendingUp, UserPlus, type LucideIcon } from 'lucide-react';

export type StepItem = { icon: LucideIcon; title: string; description: string };
export type FeatureItem = { icon: LucideIcon; title: string; description: string };
export type FeatureDetail = FeatureItem & { id: string; benefits: string[]; imageUrl: string; imageAlt: string };
export type FaqCategory = 'Getting started' | 'Career guidance' | 'CV and skills' | 'Mentoring';
export type FaqItem = { question: string; answer: string; category: FaqCategory };

export const FEATURES: FeatureItem[] = [
  { icon: Compass, title: 'AI Career Discovery', description: 'Explore suitable technology career paths using your interests, qualifications, skills and assessment results.' },
  { icon: FileSearch, title: 'Intelligent CV Analysis', description: 'Upload your CV and receive structured feedback about your qualifications, skills, experience and career readiness.' },
  { icon: GitCompare, title: 'Skills Gap Analysis', description: 'Identify the difference between your existing skills and the skills associated with your recommended career direction.' },
  { icon: Route, title: 'Personalized Learning Roadmap', description: 'Generate a structured learning roadmap showing the skills and learning areas you should prioritize.' },
  { icon: TrendingUp, title: 'Career Readiness Tracking', description: 'Monitor your development, review completed activities and understand your progress towards career readiness.' },
  { icon: MessagesSquare, title: 'Mentor Guidance', description: 'Receive guidance, feedback and support from mentors in a space built around your development.' },
];

export const FEATURE_DETAILS: FeatureDetail[] = [
  {
    id: 'career-discovery', icon: Compass, title: 'AI Career Discovery',
    description: 'GradPath AI looks at your interests, qualifications, skills and assessment results and suggests technology career families that may suit you. Each suggestion comes with a supporting score, so you can see why it was made and compare directions side by side.',
    benefits: ['Compare several technology career families in one view', 'See the reasoning and score behind every suggestion', 'Revisit your assessment as your interests change'],
    imageUrl: 'https://images.pexels.com/photos/39219728/pexels-photo-39219728.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'A young woman planning her career with notes beside a laptop',
  },
  {
    id: 'cv-analysis', icon: FileSearch, title: 'Intelligent CV Analysis',
    description: 'Paste the text of your CV and receive structured feedback on the qualifications, skills, experience and readiness it shows. The feedback is organised so you can see what to strengthen before you apply.',
    benefits: ['Structured feedback rather than a single score', 'Highlights qualifications and skills to emphasise', 'Clear next steps you can act on straight away'],
    imageUrl: 'https://images.pexels.com/photos/5668858/pexels-photo-5668858.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'A candidate completing an application form in an office',
  },
  {
    id: 'skills-gap', icon: GitCompare, title: 'Skills Gap Analysis',
    description: 'Your listed skills are compared with the skills associated with your recommended career direction. The result shows which areas are already strong and which need development, so your effort goes where it matters most.',
    benefits: ['A clear view of strengths and gaps', 'Compare against a specific career direction', 'Prioritise learning based on real differences'],
    imageUrl: 'https://images.pexels.com/photos/7971357/pexels-photo-7971357.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Colleagues reviewing a checklist document together',
  },
  {
    id: 'learning-roadmap', icon: Route, title: 'Personalized Learning Roadmaps',
    description: 'Based on the gaps identified for your direction, GradPath AI builds a roadmap of the skills and learning areas to prioritise. Each task can be marked as complete, so the plan stays current as you learn.',
    benefits: ['Prioritised learning areas in a logical order', 'Tasks you can mark as complete', 'A plan that adapts as your profile changes'],
    imageUrl: 'https://images.pexels.com/photos/6266990/pexels-photo-6266990.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'A student following an online course on a laptop',
  },
  {
    id: 'readiness-tracking', icon: TrendingUp, title: 'Career Readiness Tracking',
    description: 'Track your development over time. Review completed activities, see how your skills and roadmap progress, and understand how close you are to the readiness your target career expects.',
    benefits: ['Track completed roadmap activities', 'Follow progress across assessments and skills', 'Keep a record of your development journey'],
    imageUrl: 'https://images.pexels.com/photos/39225931/pexels-photo-39225931.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'Multiple screens showing charts and project progress',
  },
  {
    id: 'mentor-guidance', icon: MessagesSquare, title: 'Mentor Guidance',
    description: 'Mentors can review your progress and share written feedback that appears in your workspace. Guidance stays connected to your roadmap, so advice and development plans are kept together.',
    benefits: ['Written feedback from mentors in your workspace', 'Guidance linked to your roadmap and progress', 'Support from people who know your field'],
    imageUrl: 'https://images.pexels.com/photos/9572676/pexels-photo-9572676.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    imageAlt: 'A mentor and a student discussing learning goals',
  },
];

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  { icon: UserPlus, title: 'Create Your Profile', description: 'Add your academic background, qualifications, interests and current skills.' },
  { icon: Compass, title: 'Discover Your Career Direction', description: 'Complete the career assessment and explore technology career families that suit your profile.' },
  { icon: GitCompare, title: 'Analyse Your Skills', description: 'Compare your skills with the expectations of your chosen direction to see what is strong and what is missing.' },
  { icon: Route, title: 'Build Your Development Roadmap', description: 'Work through a prioritized roadmap of learning areas and practical tasks.' },
  { icon: TrendingUp, title: 'Track Your Progress', description: 'Mark completed activities and follow your readiness as your skills develop.' },
];

export const JOURNEY_STEPS: StepItem[] = [
  { icon: UserPlus, title: 'Create your account', description: 'Register as a student with your academic details to open your personal workspace.' },
  { icon: ClipboardCheck, title: 'Complete your career profile and assessment', description: 'Share your academic background, qualifications, interests and skills, then complete the career assessment.' },
  { icon: Compass, title: 'Discover suitable career pathways', description: 'GradPath AI analyzes your profile and suggests technology career directions, each with a supporting score.' },
  { icon: GitCompare, title: 'Analyse your skills and identify gaps', description: 'Compare your current skills with the skills associated with the direction you are considering.' },
  { icon: Route, title: 'Receive a personalized development roadmap', description: 'Get prioritised learning areas and tasks that guide your development.' },
  { icon: TrendingUp, title: 'Track your career development', description: 'Mark completed activities, review your progress and follow your readiness over time.' },
];

export const APPROACH_STEPS: StepItem[] = [
  { icon: UserPlus, title: 'Student Profile', description: 'Your academic background, qualifications, interests and skills.' },
  { icon: ClipboardCheck, title: 'Career Assessment', description: 'Structured questions about your interests and existing competencies.' },
  { icon: Brain, title: 'AI Career Insights', description: 'Suggested technology career directions with supporting scores.' },
  { icon: GitCompare, title: 'Skills Gap Analysis', description: 'The skills you have compared with those your direction expects.' },
  { icon: Route, title: 'Personalized Roadmap', description: 'Prioritised learning areas and tasks to work through.' },
];

export const CORE_VALUES = ['Accessibility', 'Innovation', 'Student empowerment', 'Personal development', 'Data-informed decision-making'];

export const FAQ_ITEMS: FaqItem[] = [
  { category: 'Getting started', question: 'What is GradPath AI?', answer: 'GradPath AI is an AI-powered career guidance platform for university students and recent graduates. It brings career assessment, CV analysis, skills gap identification and personalized learning roadmaps together in one place.' },
  { category: 'Getting started', question: 'Who can use GradPath AI?', answer: 'Students and recent graduates can create an account and use the full student workspace. Mentors and administrators have role-specific workspaces for guiding students and managing the platform.' },
  { category: 'Getting started', question: 'Do I need previous work experience to use the platform?', answer: 'No. GradPath AI is designed for students and recent graduates, so your academic background, coursework and skills are enough to get started.' },
  { category: 'Career guidance', question: 'How does the AI career recommendation process work?', answer: 'Your profile, qualifications, interests and assessment results are used to suggest technology career directions, each with a supporting score. The recommendations are intended to support your decision-making. They are not guarantees of employment or career suitability.' },
  { category: 'CV and skills', question: 'Can I upload my CV for analysis?', answer: 'Yes. You can paste the text of your CV into the CV analysis page to receive structured feedback. Uploaded files are not read automatically yet, so paste the text rather than relying on the file alone.' },
  { category: 'CV and skills', question: 'How does the skills gap analysis work?', answer: 'Your listed skills are compared with the skills associated with a target career. The result shows which areas are strong and which need development. The reference skill set is not based on live employment data.' },
  { category: 'CV and skills', question: 'Does GradPath AI provide personalized learning recommendations?', answer: 'Yes. Your learning roadmap lists the skills and learning areas to prioritize, based on the gaps identified for your career direction. You can mark tasks as you complete them and follow your progress.' },
  { category: 'Mentoring', question: 'Can mentors review my progress?', answer: 'Yes. Mentors can review student progress and write feedback, which appears in the student workspace so that guidance is kept in one place.' },
];
