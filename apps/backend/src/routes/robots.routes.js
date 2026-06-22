import { RobotsService } from "../services/robots.service";
import { createRobotSchema, updateRobotSchema } from "../schemas/robots.schema";
export const robotRoutes = async (fastify) => {
    // Proteger todas as rotas de robôs
    fastify.addHook("preHandler", fastify.authenticate);
    fastify.get("/", async () => {
        return RobotsService.listRobots();
    });
    fastify.get("/:id", async (request, reply) => {
        const { id } = request.params;
        try {
            return await RobotsService.getRobotById(id);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    fastify.get("/slug/:slug", async (request, reply) => {
        const { slug } = request.params;
        try {
            return await RobotsService.getRobotBySlug(slug);
        }
        catch (e) {
            return reply.status(404).send({ error: e.message });
        }
    });
    fastify.post("/", async (request, reply) => {
        const parseResult = createRobotSchema.safeParse(request.body);
        if (!parseResult.success) {
            return reply.status(400).send({
                error: "Dados de robô inválidos.",
                details: parseResult.error.errors.map((e) => e.message),
            });
        }
        const createData = {
            name: parseResult.data.name,
            slug: parseResult.data.slug,
        };
        if (parseResult.data.description !== undefined)
            createData.description = parseResult.data.description;
        if (parseResult.data.environment !== undefined)
            createData.environment = parseResult.data.environment;
        if (request.user?.id !== undefined)
            createData.createdById = request.user.id;
        try {
            const robot = await RobotsService.createRobot(createData);
            return reply.status(201).send(robot);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
    fastify.put("/:id", async (request, reply) => {
        const { id } = request.params;
        const parseResult = updateRobotSchema.safeParse(request.body);
        if (!parseResult.success) {
            return reply.status(400).send({
                error: "Dados de atualização inválidos.",
                details: parseResult.error.errors.map((e) => e.message),
            });
        }
        const updateData = {};
        if (parseResult.data.name !== undefined)
            updateData.name = parseResult.data.name;
        if (parseResult.data.slug !== undefined)
            updateData.slug = parseResult.data.slug;
        if (parseResult.data.description !== undefined)
            updateData.description = parseResult.data.description;
        if (parseResult.data.environment !== undefined)
            updateData.environment = parseResult.data.environment;
        if (parseResult.data.status !== undefined)
            updateData.status = parseResult.data.status;
        try {
            const robot = await RobotsService.updateRobot(id, updateData);
            return reply.send(robot);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
    fastify.delete("/:id", async (request, reply) => {
        const { id } = request.params;
        try {
            return await RobotsService.deleteRobot(id);
        }
        catch (e) {
            return reply.status(400).send({ error: e.message });
        }
    });
};
//# sourceMappingURL=robots.routes.js.map