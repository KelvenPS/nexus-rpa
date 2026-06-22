import type { FastifyPluginAsync } from "fastify";
import { CredentialsService } from "../services/credentials.service";
import { z } from "zod";

const createCredentialSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  type: z.string().min(1, "Tipo é obrigatório"),
  environment: z.enum(["development", "homologation", "production"]).default("development"),
  identifier: z.string().optional(),
  encryptedValue: z.string().min(1, "Valor é obrigatório"),
});

const updateCredentialSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  environment: z.enum(["development", "homologation", "production"]).optional(),
  identifier: z.string().optional(),
  encryptedValue: z.string().min(1).optional(),
});

export const credentialRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.get("/", async () => {
    return CredentialsService.list();
  });

  fastify.post("/", async (request, reply) => {
    const parsed = createCredentialSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados inválidos.",
        details: parsed.error.errors.map((e) => e.message),
      });
    }
    try {
      const d = parsed.data;
      const credential = await CredentialsService.create({
        name: d.name,
        type: d.type,
        environment: d.environment,
        encryptedValue: d.encryptedValue,
        ...(d.identifier !== undefined ? { identifier: d.identifier } : {}),
      });
      return reply.status(201).send(credential);
    } catch (e: any) {
      return reply.status(400).send({ error: e.message });
    }
  });

  fastify.put("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateCredentialSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados inválidos.",
        details: parsed.error.errors.map((e) => e.message),
      });
    }
    try {
      const d = parsed.data;
      const updateData: Parameters<typeof CredentialsService.update>[1] = {};
      if (d.name !== undefined) updateData.name = d.name;
      if (d.type !== undefined) updateData.type = d.type;
      if (d.environment !== undefined) updateData.environment = d.environment;
      if (d.identifier !== undefined) updateData.identifier = d.identifier;
      if (d.encryptedValue !== undefined) updateData.encryptedValue = d.encryptedValue;
      const credential = await CredentialsService.update(id, updateData);
      return reply.send(credential);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });

  fastify.delete("/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      return await CredentialsService.delete(id);
    } catch (e: any) {
      return reply.status(404).send({ error: e.message });
    }
  });
};
