// Add the EntrepriseWithFollowInfo interface
export interface EntrepriseWithFollowInfo {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId: string;
  rib?: string;
  createdAt: string;
  followerCount: number;
  isFollowedByCurrentUser: boolean;
} 