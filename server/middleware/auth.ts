import type { Request, Response, NextFunction } from 'express';

// Simple admin authentication middleware
// In production, you would use proper session management, JWT tokens, or OAuth
export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const providedPassword = req.headers.authorization?.replace('Bearer ', '');

  if (!providedPassword || providedPassword !== adminPassword) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  next();
}

// Check if admin is authenticated (for frontend)
export function checkAdminAuth(req: Request, res: Response) {
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const providedPassword = req.headers.authorization?.replace('Bearer ', '');

  return res.json({
    authenticated: providedPassword === adminPassword
  });
}