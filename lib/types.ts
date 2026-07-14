export interface EnvRow {
  id: string;
  name: string;
  value: string;
  createdAt: string;
}

export interface Project {
  _id: string;
  ownerId: string;
  name: string;
  description?: string;
  notes?: string;
  isPublic: boolean;
  rows: EnvRow[];
  createdAt: string;
}

export interface User {
  _id: string;
  email: string;
  username: string;
  name?: string;
  bio?: string;
  createdAt: string;
}
