import { projectTitlesStore, submissionsStore, usersStore } from '../data/mockStore';
import { SystemReport } from '../models/Report';

export const reportService = {
  getSystemAnalytics(): SystemReport {
    const totalStudents = usersStore.filter((u) => u.role === 'student').length;
    const approvedTitles = projectTitlesStore.filter((t) => t.status === 'APPROVED').length;
    const pendingApprovals = projectTitlesStore.filter((t) => t.status === 'PENDING').length;
    const rejectedTitles = projectTitlesStore.filter((t) => t.status === 'REJECTED').length;
    const allSubs = Object.values(submissionsStore);

    const week1Done = allSubs.filter((s) => s.week1Completed).length;
    const week2Done = allSubs.filter((s) => s.week2Completed).length;
    const week3Done = allSubs.filter((s) => s.week3Completed).length;
    const week4Done = allSubs.filter((s) => s.week4Completed).length;

    const sectionBreakdown: Record<string, number> = {};
    projectTitlesStore.forEach((p) => {
      if (p.section) {
        sectionBreakdown[p.section] = (sectionBreakdown[p.section] || 0) + 1;
      }
    });

    return {
      totalStudents,
      pendingApprovals,
      approvedTitles,
      rejectedTitles,
      week1Done,
      week2Done,
      week3Done,
      week4Done,
      duplicateTitlesBlocked: 14,
      sectionBreakdown,
    };
  },
};
