import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { prisma } from '../../lib/prisma';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });
  res.status(201).json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});
