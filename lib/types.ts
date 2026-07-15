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
  // The date the user says the project was actually built (e.g. "December 2025") —
  // separate from createdAt, which is when it was added to Env Vault.
  projectDate?: string;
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
