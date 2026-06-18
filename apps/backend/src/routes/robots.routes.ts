import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../plugins/prisma";

export const robotRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async () => {
    const robots = await prisma.robot.findMany({
      include: {
        _count: { select: { flows: true, executions: true } }
      },
      orderBy: { updatedAt: 'desc' }
    });
    return robots;
  });

  fastify.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    
    const robot = await prisma.robot.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        flows: {
          orderBy: { version: 'desc' },
          take: 5
        }
      }
    });

    if (!robot) {
      return reply.status(404).send({ error: "Robot not found" });
    }

    return robot;
  });

  fastify.post("/", async (request, reply) => {
    const { name, slug, description, environment, createdById } = request.body as any;
    
    // Check if user exists or fallback to first admin
    let userId = createdById;
    if (!userId) {
      const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
      userId = admin?.id;
    }

    const robot = await prisma.robot.create({
      data: {
        name,
        slug,
        description,
        environment,
        createdById: userId
      }
    });

    // Criar flow vazio
    await prisma.flow.create({
      data: {
        robotId: robot.id,
        name: "Fluxo inicial",
        version: "1.0.0",
        status: "DRAFT",
        nodesJson: [],
        edgesJson: [],
      }
    });

    return reply.status(201).send(robot);
  });
};