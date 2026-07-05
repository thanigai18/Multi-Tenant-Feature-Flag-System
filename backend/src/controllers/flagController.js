const prisma = require('../services/prismaService');

async function createFlag(req, res) {
  try {
    const { feature_key, featureKey, description, is_enabled, isEnabled } = req.body;
    const key = featureKey || feature_key;
    const enabled = isEnabled !== undefined ? isEnabled : (is_enabled !== undefined ? is_enabled : false);

    if (!key) {
      return res.status(400).json({ error: 'feature_key is required' });
    }

    const orgId = req.auth.organizationId;

    const existingFlag = await prisma.featureFlag.findUnique({
      where: {
        organizationId_featureKey: {
          organizationId: orgId,
          featureKey: key
        }
      }
    });

    if (existingFlag) {
      if (!existingFlag.isDeleted) {
        return res.status(409).json({ error: `Feature flag '${key}' already exists in this organization` });
      }

      const restoredFlag = await prisma.featureFlag.update({
        where: { id: existingFlag.id },
        data: {
          description: description || null,
          isEnabled: enabled,
          isDeleted: false
        }
      });
      return res.status(201).json(restoredFlag);
    }

    const flag = await prisma.featureFlag.create({
      data: {
        featureKey: key,
        description: description || null,
        isEnabled: enabled,
        organizationId: orgId,
        isDeleted: false
      }
    });

    return res.status(201).json(flag);
  } catch (error) {
    console.error('Create flag error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function listFlags(req, res) {
  try {
    const orgId = req.auth.organizationId;
    const flags = await prisma.featureFlag.findMany({
      where: {
        organizationId: orgId,
        isDeleted: false
      },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(flags);
  } catch (error) {
    console.error('List flags error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function updateFlag(req, res) {
  try {
    const { id } = req.params;
    const orgId = req.auth.organizationId;
    const { description, is_enabled, isEnabled } = req.body;

    const flag = await prisma.featureFlag.findFirst({
      where: {
        id,
        organizationId: orgId,
        isDeleted: false
      }
    });

    if (!flag) {
      return res.status(404).json({ error: 'Feature flag not found' });
    }

    const updateData = {};
    if (description !== undefined) updateData.description = description;
    
    if (isEnabled !== undefined) {
      updateData.isEnabled = isEnabled;
    } else if (is_enabled !== undefined) {
      updateData.isEnabled = is_enabled;
    }

    const updatedFlag = await prisma.featureFlag.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json(updatedFlag);
  } catch (error) {
    console.error('Update flag error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function deleteFlag(req, res) {
  try {
    const { id } = req.params;
    const orgId = req.auth.organizationId;

    const flag = await prisma.featureFlag.findFirst({
      where: {
        id,
        organizationId: orgId,
        isDeleted: false
      }
    });

    if (!flag) {
      return res.status(404).json({ error: 'Feature flag not found' });
    }

    await prisma.featureFlag.update({
      where: { id },
      data: { isDeleted: true }
    });

    return res.status(204).send();
  } catch (error) {
    console.error('Delete flag error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = {
  createFlag,
  listFlags,
  updateFlag,
  deleteFlag
};
