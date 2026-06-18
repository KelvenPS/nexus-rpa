import type { FastifyInstance } from "fastify";

const robots = [
  {
    id: "rpa-valorizacao-guias",
    name: "RPA - Valorização de Guias",
    status: "active",
    environment: "production",
  },
];

export async function robotRoutes(app: FastifyInstance) {
  app.get("/", async () => {
    return {
      data: robots,
    };
  });

  app.get("/:id", async (request) => {
    const { id } = request.params as { id: string };

    const robot = robots.find((item) => item.id === id);

    if (!robot) {
      return {
        error: "Robô não encontrado",
      };
    }

    return {
      data: robot,
    };
  });
}