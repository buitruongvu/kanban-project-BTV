import type { Member } from "./user.type";

export interface Board {
  id: number;
  title: string;
  description: string;
  color: string;
  isPublic: boolean;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
  lists: List[];
  members: Member[];
  owner: {
    id: number;
    name: string;
    email: string;
  };
  _count: {
    lists: number;
    members: number;
  };
}

export interface BoardListResponse {
  boards: Board[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface Card {
  id: number
  title: string
  description?: string
  position: number
  listId: number
  createdAt: string
  updatedAt: string
}


export interface List {
  id: number
  title: string
  position: number
  boardId: number
  createdAt: string
  updatedAt: string
  cards: Card[]
}