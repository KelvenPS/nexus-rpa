import type { FastifyPluginAsync } from "fastify";
import { UsersService } from "../services/users.service";
import { UserRole } from "@prisma/client";

export const userRoutes: FastifyPluginAsync = async (fastify) => {
  // Proteger todas as rotas de usuário
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.get("/", async () => {
    return UsersService.listUsers();
  });

  fastify.get("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      return await UsersService.getUserById(id);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  fastify.post("/", async (request, reply) => {
    const { name, email, password, role } = request.body as any;
    if (!name || !email) {
      return reply.status(400).send({ error: "Nome e e-mail são obrigatórios." });
    }

    try {
      const user = await UsersService.createUser({ name, email, password, role });
      return reply.status(201).send(user);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  fastify.put("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const { name, email, password, role } = request.body as any;

    try {
      const user = await UsersService.updateUser(id, { name, email, password, role });
      return reply.send(user);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      return await UsersService.deleteUser(id);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });
};
