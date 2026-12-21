import api from './axios';

export interface SquadMember {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  xp: number;
  selectedLevel: string;
  currentLeague: string;
  role: string;
  isOnline: boolean;
  joinedAt: string;
}

export interface SquadData {
  id: string;
  name: string;
  inviteCode: string;
  leaderId: string;
  maxMembers: number;
  isLeader: boolean;
  members: SquadMember[];
}

export const squadApi = {
  getMySquad: async (): Promise<SquadData> => {
    const res = await api.get('/squad/me');
    return res.data?.data;
  },

  joinByCode: async (inviteCode: string): Promise<{
    squad: SquadData;
    bonusGemsAwarded: number;
    gems: number;
    message: string;
  }> => {
    const res = await api.post('/squad/join', { inviteCode });
    return res.data?.data;
  },

  leaveSquad: async (): Promise<SquadData> => {
    const res = await api.post('/squad/leave');
    return res.data?.data;
  },

  renameSquad: async (name: string): Promise<SquadData> => {
    const res = await api.put('/squad/name', { name });
    return res.data?.data;
  },

  regenerateCode: async (): Promise<SquadData> => {
    const res = await api.post('/squad/regenerate');
    return res.data?.data;
  },
};
