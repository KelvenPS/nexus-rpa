import type { FastifyPluginAsync } from "fastify";
import { SettingsService } from "../services/settings.service";
import { z } from "zod";

const upsertSettingsSchema = z.record(z.string(), z.any());

export const settingsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.get("/", async () => {
    return SettingsService.getAll();
  });

  fastify.put("/", async (request, reply) => {
    const parsed = upsertSettingsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "Payload inválido." });
    }
    try {
      const settings = await SettingsService.upsertMany(parsed.data);
      return reply.send(settings);
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  });
};
