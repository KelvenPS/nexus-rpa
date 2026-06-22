import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { UserRole } from "@prisma/client";
export class UsersService {
    static async listUsers() {
        return prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }
    static async getUserById(id) {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user)
            throw new Error("Usuário não encontrado.");
        return user;
    }
    static async createUser(data) {
        const existing = await prisma.user.findUnique({ where: { email: data.email } });
        if (existing)
            throw new Error("E-mail já cadastrado.");
        const password = data.password || "default123";
        const passwordHash = await bcrypt.hash(password, 10);
        return prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                role: data.role || UserRole.ADMIN,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });
    }
    static async updateUser(id, data) {
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.role !== undefined)
            updateData.role = data.role;
        if (data.email !== undefined) {
            const existing = await prisma.user.findUnique({ where: { email: data.email } });
            if (existing && existing.id !== id)
                throw new Error("E-mail já está em uso por outro usuário.");
            updateData.email = data.email;
        }
        if (data.password !== undefined && data.password !== "") {
            updateData.passwordHash = await bcrypt.hash(data.password, 10);
        }
        try {
            return await prisma.user.update({
                where: { id },
                data: updateData,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    createdAt: true,
                },
            });
        }
        catch (e) {
            throw new Error("Usuário não encontrado.");
        }
    }
    static async deleteUser(id) {
        try {
            await prisma.user.delete({ where: { id } });
            return { success: true };
        }
        catch (e) {
            throw new Error("Usuário não encontrado ou não pôde ser deletado.");
        }
    }
}
//# sourceMappingURL=users.service.js.map