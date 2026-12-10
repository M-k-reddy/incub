import { Router } from 'express';
import { prisma } from '../../lib/prisma';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const user = await prisma.user.create({
    data: { name, email, passwordHash: password },
  });
  res.status(201).json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});
