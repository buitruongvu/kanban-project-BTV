export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: number;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: number;
  role: string;
  boardId: number;
  userId: number;
  user: {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
  };
}
