import type { FastifyPluginAsync } from "fastify";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { fetchRecommendations } from "../lib/openrouter.js";
import { AppError, type RecommendationRequestBody } from "../types/recommendation.js";

const recommendationBodySchema = {
  type: "object",
  required: ["tags", "taskDescription"],
  additionalProperties: false,
  properties: {
    tags: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    taskDescription: {
      type: "string",
      minLength: 1,
    },
    email: {
      type: "string",
      format: "email",
    },
  },
} as const;

export const recommendationsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post<{ Body: RecommendationRequestBody }>(
    "/api/recommendations",
    {
      schema: {
        body: recommendationBodySchema,
      },
    },
    async (request, reply) => {
      const tags = request.body.tags.map((tag) => tag.trim()).filter(Boolean);
      const taskDescription = request.body.taskDescription.trim();
      const email = request.body.email?.trim().toLowerCase();

      if (tags.length === 0) {
        throw new AppError("At least one tag is required.", 400);
      }

      if (!taskDescription) {
        throw new AppError("taskDescription is required.", 400);
      }

      const recommendations = await fetchRecommendations({
        tags,
        taskDescription,
      });

      if (email) {
        const user = await prisma.user.upsert({
          where: { email },
          update: {},
          create: { email },
        });

        await prisma.recommendationHistory.create({
          data: {
            userId: user.id,
            userRequest: taskDescription,
            aiResponse: recommendations as unknown as Prisma.InputJsonValue,
          },
        });
      }

      return reply.send(recommendations);
    },
  );
};
