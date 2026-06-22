import type { FastifyPluginAsync } from "fastify";
import jwt from "jsonwebtoken";
import { wsBroadcaster } from "../ws/ws-broadcaster";

export const wsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/executions/:executionId",
    { websocket: true },
    (socket, request) => {
      const { executionId } = request.params as { executionId: string };
      const { token } = request.query as { token?: string };
      const secret = process.env.JWT_SECRET ?? "change-me";

      try {
        jwt.verify(token ?? "", secret);
      } catch {
        socket.close(4001, "Unauthorized");
        return;
      }

      wsBroadcaster.add(socket, executionId);
      socket.send(JSON.stringify({ event: "connected", data: { executionId } }));
    }
  );
};
