import Fastify from "fastify";
import cors from "@fastify/cors";
import { prisma } from "./lib/prisma.js";
import { recommendationsRoutes } from "./routes/recommendations.js";
import { AppError } from "./types/recommendation.js";

type ValidationError = Error & {
  validation: unknown;
};

function hasValidationError(error: unknown): error is ValidationError {
  return error instanceof Error && "validation" in error;
}

const server = Fastify({
  logger: true,
});

await server.register(cors, {
  origin: "*",
});

server.get("/health", async () => {
  await prisma.$queryRaw`SELECT 1`;

  return { status: "ok" };
});

await server.register(recommendationsRoutes);

server.setErrorHandler((error, _request, reply) => {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }

  if (hasValidationError(error)) {
    return reply.status(400).send({ message: error.message });
  }

  server.log.error(error);
  return reply.status(500).send({ message: "Internal server error." });
});

const start = async () => {
  const port = Number(process.env.PORT || 5000);
  const host = "0.0.0.0";

  try {
    await prisma.$connect();
    await server.listen({ port, host });
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
};

const shutdown = async () => {
  await server.close();
  await prisma.$disconnect();
};

process.on("SIGINT", async () => {
  await shutdown();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await shutdown();
  process.exit(0);
});

await start();
