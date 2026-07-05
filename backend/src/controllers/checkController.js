const prisma = require('../services/prismaService');

async function checkFlag(req, res) {
  try {
    const { org, feature_key } = req.query;

    if (!org || !feature_key) {
      return res.status(400).json({ error: 'Query parameters org (slug) and feature_key are required' });
    }

    const organization = await prisma.organization.findUnique({
      where: { slug: org.toLowerCase() }
    });

    if (!organization) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    const flag = await prisma.featureFlag.findFirst({
      where: {
        organizationId: organization.id,
        featureKey: feature_key,
        isDeleted: false
      }
    });

    if (!flag) {
      return res.status(404).json({
        error: `Feature flag '${feature_key}' not found in organization '${org}'`
      });
    }

    return res.status(200).json({
      feature_key: flag.featureKey,
      enabled: flag.isEnabled
    });
  } catch (error) {
    console.error('Check feature flag error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = {
  checkFlag
};
