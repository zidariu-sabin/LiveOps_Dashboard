import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { UserRole, JwtPayload } from '@liveops/shared';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

const JWT_SECRET = process.env['JWT_SECRET'] || 'super-secret-dev-key';

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.sendStatus(401);
    return;
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      res.sendStatus(403);
      return;
    }
    (req as AuthRequest).user = user;
    next();
  });
};

export const authorizeRole = (requiredRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as AuthRequest).user;
    if (!user) {
      res.sendStatus(401);
      return;
    }

    if (!requiredRoles.includes(user.role)) {
      res.sendStatus(403);
      return;
    }

    next();
  };
};