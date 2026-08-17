export type UserRole = 'student' | 'admin';

export type TitleStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isEmailVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  rollNumber: string;
  section: string; // e.g., "AI&DS-A", "AI&DS-B"
  photoUrl?: string;
  phone?: string;
}

export interface ProjectTitle {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  section: string;
  title: string;
  domain: string; // e.g., "Computer Vision", "NLP", "Deep Learning", "Generative AI"
  techStack: string;
  summary: string;
  status: TitleStatus;
  rejectionReason?: string;
  submittedAt: string;
  approvedAt?: string;
  countdownDeadline?: string; // 30-day ISO timestamp after approval
}

export interface SolutionApproach {
  title: string;
  methodology: string;
  pros: string;
  cons: string;
}

export interface Week1Data {
  projectDescription: string; // Min 150 words requirement
  wordCount: number;
  objectives: string;
  problemStatement: string;
  submittedAt: string;
}

export interface Week2Data {
  approaches: SolutionApproach[];
  comparativeAnalysis: string;
  chosenApproachJustification: string;
  submittedAt: string;
}

export interface Week3Data {
  implementationResults: string;
  testingResults: string;
  testCasesPassed: number;
  testCasesTotal: number;
  resultImageUrls: string[];
  pdfFileUrl?: string;
  pdfFileName?: string;
  submittedAt: string;
}

export interface Week4Data {
  githubRepoUrl: string;
  prototypeScreenshotUrl: string;
  finalResultScreenshotUrl: string;
  finalReportPdfUrl?: string;
  finalReportFileName?: string;
  keyFindings: string;
  submittedAt: string;
}

export interface UnlockRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  section: string;
  week: number; // 1, 2 (Weeks 2&3), 3 (Weeks 4&5), or 4 (Week 6)
  weekLabel: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  reviewedAt?: string;
  adminNote?: string;
}

export interface StudentSubmissions {
  studentId: string;
  week1Completed: boolean;
  week1Data?: Week1Data;
  week1Deadline?: string; // 7 days from title approval
  week1UnlockedByAdmin?: boolean;

  week2Completed: boolean;
  week2Data?: Week2Data;
  week2Deadline?: string; // 14 days for Weeks 2 & 3 Literature Review
  week2UnlockedByAdmin?: boolean;

  week3Completed: boolean;
  week3Data?: Week3Data;
  week3Deadline?: string; // 14 days for Weeks 4 & 5 Implementation & Testing
  week3UnlockedByAdmin?: boolean;

  week4Completed: boolean;
  week4Data?: Week4Data;
  week4Deadline?: string; // 7 days for Week 6 Final Submission
  week4UnlockedByAdmin?: boolean;

  unlockRequests?: UnlockRequest[];
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  type: 'APPROVAL' | 'REJECTED' | 'WEEK_UNLOCK' | 'REMINDER' | 'SYSTEM' | 'SUBMISSION';
}

export interface SystemReport {
  totalStudents: number;
  pendingApprovals: number;
  approvedTitles: number;
  rejectedTitles: number;
  week1Done: number;
  week2Done: number;
  week3Done: number;
  week4Done: number;
  duplicateTitlesBlocked: number;
  sectionBreakdown: Record<string, number>;
}
