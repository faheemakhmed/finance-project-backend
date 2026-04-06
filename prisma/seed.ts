import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const analystPassword = await bcrypt.hash('analyst123', 10);
  const viewerPassword = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@example.com' },
    update: {},
    create: {
      name: 'Analyst User',
      email: 'analyst@example.com',
      password: analystPassword,
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@example.com' },
    update: {},
    create: {
      name: 'Viewer User',
      email: 'viewer@example.com',
      password: viewerPassword,
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  console.log('Created users:', { admin: admin.email, analyst: analyst.email, viewer: viewer.email });

  const categories = {
    income: ['Salary', 'Freelance', 'Investment', 'Bonus', 'Other Income'],
    expense: ['Rent', 'Utilities', 'Food', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Other Expense'],
  };

  const records = [
    { amount: 5000, type: 'INCOME', category: categories.income[0], date: new Date('2026-01-15'), notes: 'January salary' },
    { amount: 1500, type: 'INCOME', category: categories.income[1], date: new Date('2026-01-20'), notes: 'Project payment' },
    { amount: 1200, type: 'EXPENSE', category: categories.expense[0], date: new Date('2026-01-01'), notes: 'Monthly rent' },
    { amount: 150, type: 'EXPENSE', category: categories.expense[1], date: new Date('2026-01-05'), notes: 'Electricity and water' },
    { amount: 300, type: 'EXPENSE', category: categories.expense[2], date: new Date('2026-01-10'), notes: 'Groceries' },
    { amount: 4500, type: 'INCOME', category: categories.income[0], date: new Date('2026-02-15'), notes: 'February salary' },
    { amount: 800, type: 'INCOME', category: categories.income[2], date: new Date('2026-02-10'), notes: 'Dividend income' },
    { amount: 1200, type: 'EXPENSE', category: categories.expense[0], date: new Date('2026-02-01'), notes: 'Monthly rent' },
    { amount: 200, type: 'EXPENSE', category: categories.expense[3], date: new Date('2026-02-05'), notes: 'Gas and maintenance' },
    { amount: 5500, type: 'INCOME', category: categories.income[0], date: new Date('2026-03-15'), notes: 'March salary' },
    { amount: 2500, type: 'INCOME', category: categories.income[3], date: new Date('2026-03-20'), notes: 'Performance bonus' },
    { amount: 1200, type: 'EXPENSE', category: categories.expense[0], date: new Date('2026-03-01'), notes: 'Monthly rent' },
    { amount: 180, type: 'EXPENSE', category: categories.expense[1], date: new Date('2026-03-05'), notes: 'Internet and phone' },
    { amount: 400, type: 'EXPENSE', category: categories.expense[4], date: new Date('2026-03-15'), notes: 'Movies and dining' },
    { amount: 500, type: 'EXPENSE', category: categories.expense[5], date: new Date('2026-03-10'), notes: 'Doctor visit' },
  ];

  for (const record of records) {
    await prisma.financialRecord.create({
      data: {
        ...record,
        createdById: admin.id,
      },
    });
  }

  console.log(`Created ${records.length} financial records`);
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
