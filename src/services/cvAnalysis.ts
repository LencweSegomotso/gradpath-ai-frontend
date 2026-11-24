import { CAREER_PROFILES, type CareerProfile } from '@/services/careerProfiles';

export type ExtractedInfo = {
  skills: string[];
  qualificationLines: string[];
  experienceLines: string[];
  certificationLines: string[];
  contactLine?: string;
};

export type CareerMatch = {
  career: CareerProfile;
  score: number;
  matchedCore: string[];
  matchedSupporting: string[];
  missingCore: string[];
  evidence: string[];
};

export type CvAnalysis = {
  id: string;
  createdAt: string;
  fileName: string;
  source: 'CV document' | 'Pasted text';
  characterCount: number;
  extracted: ExtractedInfo;
  matches: CareerMatch[];
  educationSummary: string;
  experienceSummary: string;
};

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SKILL_VOCABULARY: string[] = (() => {
  const seen = new Set<string>();
  for (const career of CAREER_PROFILES) {
    for (const skill of [...career.coreSkills, ...career.supportingSkills]) {
      if (!seen.has(skill.toLowerCase())) seen.add(skill.toLowerCase());
    }
  }
  return [...seen];
})();

const CERTIFICATION_PATTERN = /\b(certified|certification|certificate|compTIA|aws certified|azure|oracle certified|ccna|scrum master|itil)\b/i;
const EXPERIENCE_PATTERN = /\b(intern|internship|work experience|experience|employment|project|projects|portfolio|freelance|volunteer| developed | built | designed | implemented | deployed | maintained )\b/i;
const EDUCATION_PATTERN = /\b(bachelor|btech|b-tech|b\s?tech|diploma|advanced diploma|degree|bsc|bsc|bcom|ba |honours|masters|mtech|m\s?tech|ncv|certificate in|national diploma|graduate|university|institute|college|higher certificate)\b/i;
const CONTACT_PATTERN = /((\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})|([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})|(linkedin\.com|github\.com)\/\S+/i;


export function extractInformation(text: string): ExtractedInfo {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const lowered = text.toLowerCase();
  const skills = SKILL_VOCABULARY.filter((skill) => new RegExp(`(^|[^a-z0-9+#.])${escapeRegex(skill)}([^a-z0-9+#]|$)`, 'i').test(lowered));
  const sectionOf = (pattern: RegExp) => lines.filter((line) => pattern.test(line));
  return {
    skills,
    qualificationLines: sectionOf(EDUCATION_PATTERN).slice(0, 6),
    experienceLines: lines.filter((line) => EXPERIENCE_PATTERN.test(line)).slice(0, 8),
    certificationLines: sectionOf(CERTIFICATION_PATTERN).slice(0, 4),
    contactLine: lines.find((line) => CONTACT_PATTERN.test(line)),
  };
}

function scoreCareer(career: CareerProfile, info: ExtractedInfo, text: string): CareerMatch {
  const loweredSkills = new Set(info.skills.map((skill) => skill.toLowerCase()));
  const matchedCore = career.coreSkills.filter((skill) => loweredSkills.has(skill.toLowerCase()));
  const matchedSupporting = career.supportingSkills.filter((skill) => loweredSkills.has(skill.toLowerCase()));
  const qualificationHits = career.qualificationKeywords.filter((keyword) => text.toLowerCase().includes(keyword));
  const evidence: string[] = [
    ...matchedCore.slice(0, 4).map((skill) => `Skill listed or described: ${skill}`),
    ...qualificationHits.slice(0, 2).map((keyword) => `Qualification reference in your CV: "${keyword}"`),
    ...info.experienceLines.filter((line) => career.coreSkills.some((skill) => line.toLowerCase().includes(skill.toLowerCase()))).slice(0, 2),
  ];

  const corePoints = matchedCore.length * 4;
  const supportingPoints = matchedSupporting.length * 1.5;
  const qualificationPoints = Math.min(qualificationHits.length, 2) * 3;
  const experienceBonus = info.experienceLines.some((line) => career.coreSkills.some((skill) => line.toLowerCase().includes(skill.toLowerCase()))) ? 6 : 0;
  const maxPoints = career.coreSkills.length * 4 + 6 + career.supportingSkills.length * 1.5;
  const raw = corePoints + supportingPoints + qualificationPoints + experienceBonus;
  const score = Math.min(98, Math.round((raw / maxPoints) * 100));

  return { career, score, matchedCore, matchedSupporting, missingCore: career.coreSkills.filter((skill) => !matchedCore.includes(skill)), evidence: evidence.slice(0, 6) };
}

export function analyseCvText(text: string, fileName: string, source: 'CV document' | 'Pasted text'): CvAnalysis {
  const trimmed = text.trim().slice(0, 20000);
  const extracted = extractInformation(trimmed);
  const matches = CAREER_PROFILES.map((career) => scoreCareer(career, extracted, trimmed.toLowerCase())).sort((a, b) => b.score - a.score);
  return {
    id: `cv-${Date.now()}`,
    createdAt: new Date().toISOString(),
    fileName,
    source,
    characterCount: trimmed.length,
    extracted,
    matches,
    educationSummary: extracted.qualificationLines.length ? extracted.qualificationLines.join(' · ') : 'Not enough information found in this CV.',
    experienceSummary: extracted.experienceLines.length ? `${extracted.experienceLines.length} experience or project entries found.` : 'No clear work experience, internship or project entries were found.',
  };
}
