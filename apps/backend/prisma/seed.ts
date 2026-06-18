import { PrismaClient, RobotStatus, FlowStatus, UserRole, AgentStatus } from "@prisma/client";
import { actionRegistry } from "../src/domain/actions/action-registry";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database (Nexus RPA v2)...");

  // 1. Create Admin User
  const user = await prisma.user.upsert({
    where: { email: "admin@nexusrpa.local" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@nexusrpa.local",
      role: UserRole.ADMIN,
    },
  });
  console.log(`User created: ${user.email}`);

  // 2. Create Initial Empty Robot
  const robot = await prisma.robot.upsert({
    where: { slug: "meu-primeiro-robo" },
    update: {},
    create: {
      name: "Meu primeiro robô",
      slug: "meu-primeiro-robo",
      description: "Robô inicial para criação de fluxo RPA.",
      status: RobotStatus.ACTIVE,
      environment: "development",
      createdById: user.id,
    },
  });
  console.log(`Robot created: ${robot.slug}`);

  // 3. Create Empty Flow
  const existingFlow = await prisma.flow.findFirst({
    where: { robotId: robot.id, version: "1.0.0" }
  });

  if (!existingFlow) {
    const flow = await prisma.flow.create({
      data: {
        robotId: robot.id,
        name: "Fluxo principal",
        version: "1.0.0",
        status: FlowStatus.DRAFT,
        nodesJson: [],
        edgesJson: [],
      },
    });
    console.log(`Flow created: ${flow.id}`);
  } else {
    console.log(`Flow already exists: ${existingFlow.id}`);
  }

  // 4. Create ActionDefinitions based on actionRegistry
  for (const action of actionRegistry) {
    await prisma.actionDefinition.upsert({
      where: { type: action.type },
      update: {
        name: action.name,
        category: action.category,
        description: action.description,
        defaultConfig: action.defaultConfig,
      },
      create: {
        type: action.type,
        name: action.name,
        category: action.category,
        description: action.description,
        defaultConfig: action.defaultConfig,
      },
    });
  }
  console.log(`Registered ${actionRegistry.length} Action Definitions.`);

  // 5. Create Example Agent
  const agent = await prisma.agent.upsert({
    where: { hostname: "local-dev" },
    update: {},
    create: {
      name: "SRV-RPA",
      hostname: "local-dev",
      status: AgentStatus.OFFLINE,
    },
  });
  console.log(`Agent created: ${agent.name}`);

  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
