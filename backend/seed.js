const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean up existing data (optional but good for clean runs)
  await prisma.featureFlag.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.organization.deleteMany({});

  console.log('Cleared database tables.');

  // Create sample Organizations
  const acme = await prisma.organization.create({
    data: {
      name: 'Acme Corp',
      slug: 'acme-corp'
    }
  });

  const globex = await prisma.organization.create({
    data: {
      name: 'Globex Corporation',
      slug: 'globex'
    }
  });

  console.log('Created organizations: Acme Corp, Globex.');

  // Create Org Admins
  const acmeAdminPassHash = await bcrypt.hash('acmeadmin123', 10);
  const globexAdminPassHash = await bcrypt.hash('globexadmin123', 10);

  const acmeAdmin = await prisma.user.create({
    data: {
      email: 'admin@acme.com',
      passwordHash: acmeAdminPassHash,
      role: 'ORG_ADMIN',
      organizationId: acme.id
    }
  });

  const globexAdmin = await prisma.user.create({
    data: {
      email: 'admin@globex.com',
      passwordHash: globexAdminPassHash,
      role: 'ORG_ADMIN',
      organizationId: globex.id
    }
  });

  console.log('Created Org Admin users: admin@acme.com, admin@globex.com.');

  // Create Feature Flags
  await prisma.featureFlag.createMany({
    data: [
      {
        featureKey: 'new_checkout',
        description: 'New multi-step checkout workflow',
        isEnabled: true,
        organizationId: acme.id
      },
      {
        featureKey: 'beta_dashboard',
        description: 'V2 analytics dashboard access',
        isEnabled: false,
        organizationId: acme.id
      },
      {
        featureKey: 'new_checkout',
        description: 'Globex custom checkout flow',
        isEnabled: false,
        organizationId: globex.id
      },
      {
        featureKey: 'premium_branding',
        description: 'Allows custom CSS injection',
        isEnabled: true,
        organizationId: globex.id
      }
    ]
  });

  console.log('Created sample feature flags for Acme Corp and Globex.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
