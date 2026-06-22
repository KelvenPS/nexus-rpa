import type { FastifyInstance, FastifyReply } from "fastify";
export interface UserPayload {
    id: string;
    email: string;
    name: string;
    role: "ADMIN" | "OPERATOR" | "VIEWER";
}
declare module "fastify" {
    interface FastifyRequest {
        user?: UserPayload;
    }
    interface FastifyInstance {
        authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    }
}
declare function authPlugin(fastify: FastifyInstance): Promise<void>;
declare const _default: typeof authPlugin;
export default _default;
export { authPlugin };
//# sourceMappingURL=auth.d.ts.map