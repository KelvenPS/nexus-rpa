import { UserRole } from "@prisma/client";
export declare class UsersService {
    static listUsers(): Promise<{
        name: string;
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    static getUserById(id: string): Promise<{
        name: string;
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
        updatedAt: Date;
    }>;
    static createUser(data: {
        name: string;
        email: string;
        password?: string;
        role?: UserRole;
    }): Promise<{
        name: string;
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    static updateUser(id: string, data: {
        name?: string;
        email?: string;
        password?: string;
        role?: UserRole;
    }): Promise<{
        name: string;
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
    }>;
    static deleteUser(id: string): Promise<{
        success: boolean;
    }>;
}
//# sourceMappingURL=users.service.d.ts.map