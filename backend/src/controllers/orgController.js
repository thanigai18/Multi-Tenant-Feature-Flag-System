const prisma = require('../services/prismaService');

async function createOrg(req, res) {
  try {
    const { name, slug } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ error: 'Organization name and slug are required' });
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-_]/g, '');

    const existingOrg = await prisma.organization.findFirst({
      where: {
        OR: [
          { name },
          { slug: cleanSlug }
        ]
      }
    });

    if (existingOrg) {
      return res.status(409).json({ error: 'Organization name or slug already exists' });
    }

    const org = await prisma.organization.create({
      data: {
        name,
        slug: cleanSlug
      }
    });

    return res.status(201).json(org);
  } catch (error) {
    console.error('Create organization error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function listOrgs(req, res) {
  try {
    const orgs = await prisma.organization.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(orgs);
  } catch (error) {
    console.error('List organizations error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function deleteOrg(req, res) {
  try {
    const { id } = req.params;
    const org = await prisma.organization.findUnique({
      where: { id }
    });

    if (!org) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    await prisma.organization.delete({
      where: { id }
    });

    return res.status(204).send();
  } catch (error) {
    console.error('Delete organization error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = {
  createOrg,
  listOrgs,
  deleteOrg
};
