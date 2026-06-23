require("dotenv").config();

const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const MOCK_CUSTOMERS = [
  {
    name: "Jane Doe",
    email: "jane@example.com",
    password: "password123",
    orders: [
      {
        item: "Wireless Mouse",
        quantity: 2,
        status: "PENDING",
        totalPrice: 29.98,
        shippingAddress: "123 Main St, Springfield, IL 62701",
      },
      {
        item: "USB-C Hub",
        quantity: 1,
        status: "PROCESSING",
        totalPrice: 45.0,
        shippingAddress: "123 Main St, Springfield, IL 62701",
      },
      {
        item: "Mechanical Keyboard",
        quantity: 1,
        status: "DELIVERED",
        totalPrice: 89.99,
        shippingAddress: "123 Main St, Springfield, IL 62701",
      },
    ],
  },
  {
    name: "John Smith",
    email: "john@example.com",
    password: "password123",
    orders: [
      {
        item: "Monitor Stand",
        quantity: 1,
        status: "SHIPPED",
        totalPrice: 35.0,
        shippingAddress: "456 Oak Ave, Austin, TX 73301",
      },
      {
        item: "Webcam HD",
        quantity: 1,
        status: "PENDING",
        totalPrice: 59.99,
        shippingAddress: "456 Oak Ave, Austin, TX 73301",
      },
    ],
  },
  {
    name: "Sara Wilson",
    email: "sara@example.com",
    password: "password123",
    orders: [
      {
        item: "Laptop Sleeve",
        quantity: 1,
        status: "CANCELLED",
        totalPrice: 24.99,
        shippingAddress: "789 Pine Rd, Seattle, WA 98101",
      },
      {
        item: "External SSD 1TB",
        quantity: 1,
        status: "PROCESSING",
        totalPrice: 129.99,
        shippingAddress: "789 Pine Rd, Seattle, WA 98101",
      },
    ],
  },
];

async function upsertUser({ name, email, password, role }) {
  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.user.upsert({
    where: { email },
    update: { name, role, password: hashedPassword },
    create: { name, email, password: hashedPassword, role },
    select: { id: true, name: true, email: true, role: true },
  });
}

async function seedMockCustomer({ name, email, password, orders }) {
  const customer = await upsertUser({
    name,
    email,
    password,
    role: "CUSTOMER",
  });

  const existingOrderCount = await prisma.order.count({
    where: { customerId: customer.id },
  });

  if (existingOrderCount > 0) {
    console.log(`Mock orders already exist for ${email}, skipping`);
    return { customer, ordersCreated: 0 };
  }

  const createdOrders = await prisma.order.createMany({
    data: orders.map((order) => ({
      ...order,
      customerId: customer.id,
    })),
  });

  return { customer, ordersCreated: createdOrders.count };
}

async function main() {
  const admin = await upsertUser({
    name: process.env.ADMIN_NAME || "Admin",
    email: process.env.ADMIN_EMAIL || "admin@orderflow.com",
    password: process.env.ADMIN_PASSWORD || "admin1234",
    role: "ADMIN",
  });

  console.log("Admin user ready:", admin);

  for (const mockCustomer of MOCK_CUSTOMERS) {
    const { customer, ordersCreated } = await seedMockCustomer(mockCustomer);
    console.log(
      `Mock customer ready: ${customer.email} (${ordersCreated} orders seeded)`,
    );
  }
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
