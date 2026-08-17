import { usersStore, passwordStore, studentProfilesStore } from '../data/mockStore';
import { User, StudentProfile } from '../models/User';
import { signToken } from '../utils/jwt';

export const authService = {
  findUserByEmail(email: string): User | undefined {
    return usersStore.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserById(id: string): User | undefined {
    return usersStore.find((u) => u.id === id);
  },

  verifyPassword(userId: string, pass: string): boolean {
    return passwordStore[userId] === pass;
  },

  generateAuthToken(user: User): string {
    return signToken(user);
  },

  getStudentProfile(userId: string): StudentProfile | undefined {
    return studentProfilesStore[userId] as unknown as StudentProfile;
  },
};
