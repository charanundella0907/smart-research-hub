export const formatDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const calculateDaysRemaining = (startDateString: string, allowedDays: number): number => {
  const start = new Date(startDateString).getTime();
  const deadline = start + allowedDays * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const diff = deadline - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};
