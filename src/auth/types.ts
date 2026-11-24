export type Role = 'student' | 'mentor' | 'admin';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
  updatedAt?: string;
  studentNumber?: string;
  universityEmail?: string;
  university?: string;
  campus?: string;
  qualification?: string;
  fieldOfStudy?: string;
  yearOfStudy?: string;
  careerInterests?: string;
  skills?: string[];
};

export type ProfileUpdate = Partial<Omit<AuthUser, 'id' | 'role' | 'createdAt' | 'updatedAt'>>;
