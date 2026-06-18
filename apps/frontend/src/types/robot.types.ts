export type Robot = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: "ACTIVE" | "INACTIVE" | "DRAFT";
  environment: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    flows: number;
    executions: number;
  };
};
