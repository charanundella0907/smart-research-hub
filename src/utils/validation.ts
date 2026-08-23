export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateProjectTitle = (title: string): boolean => {
  return title.trim().length >= 10;
};

export const validateWordCount = (text: string, minWords: number): boolean => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length >= minWords;
};
