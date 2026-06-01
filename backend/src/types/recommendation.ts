export interface RecommendationRequestBody {
  tags: string[];
  taskDescription: string;
  email?: string;
}

export interface RecommendationItem {
  name: string;
  category: string;
  reason: string;
}

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
