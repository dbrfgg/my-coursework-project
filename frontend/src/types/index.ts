export type ToolCategory = 'frontend' | 'backend' | 'qa' | 'ml' | 'devops';

export interface RecommendationFormData {
  tags: ToolCategory[];
  taskDescription: string;
  email?: string;
}

export interface Recommendation {
  name: string;
  category: string;
  reason: string;
}
