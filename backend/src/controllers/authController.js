const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../services/prismaService');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-signing-key-12345';
const SUPER_EMAIL = process.env.SUPER_ADMIN_EMAIL || 'super@platform.com';
const SUPER_PASS = process.env.SUPER_ADMIN_PASSWORD || 'superpassword123';

async function register(req, res) {
  try {
    const { email, password, organizationSlug } = req.body;
    if (!email || !password || !organizationSlug) {
      return res.status(400).json({ error: 'Email, password, and organizationSlug are required' });
    }

    const org = await prisma.organization.findUnique({
      where: { slug: organizationSlug.toLowerCase() }
    });

    if (!org) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        organizationId_email: {
          organizationId: org.id,
          email: email.toLowerCase()
        }
      }
    });

    if (existingUser) {
      return res.status(409).json({ error: 'User already registered under this organization' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        role: 'ORG_ADMIN',
        organizationId: org.id
      }
    });

    const token = jwt.sign(
      { sub: user.id, role: user.role, org: user.organizationId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function login(req, res) {
  try {
    const { email, password, organizationSlug } = req.body;
    if (!email || !password || !organizationSlug) {
      return res.status(400).json({ error: 'Email, password, and organizationSlug are required' });
    }

    const org = await prisma.organization.findUnique({
      where: { slug: organizationSlug.toLowerCase() }
    });

    if (!org) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    const user = await prisma.user.findUnique({
      where: {
        organizationId_email: {
          organizationId: org.id,
          email: email.toLowerCase()
        }
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role, org: user.organizationId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

async function superLogin(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (email.toLowerCase() !== SUPER_EMAIL.toLowerCase()) {
      return res.status(401).json({ error: 'Invalid super-admin credentials' });
    }

    let isMatch = false;
    if (SUPER_PASS.startsWith('$2a$') || SUPER_PASS.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, SUPER_PASS);
    } else {
      isMatch = (password === SUPER_PASS);
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid super-admin credentials' });
    }

    const token = jwt.sign(
      { sub: 'super-admin', role: 'SUPER_ADMIN', org: null },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      token,
      role: 'SUPER_ADMIN'
    });
  } catch (error) {
    console.error('Super Login error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

module.exports = {
  register,
  login,
  superLogin
};
