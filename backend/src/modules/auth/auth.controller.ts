import { Request, Response } from 'express';
import { authService, AuthTokens } from './auth.service';
import { AppError } from '@shared/errors';

export class AuthController {
  private setRefreshCookie(res: Response, refreshToken: string) {
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/auth',
    });
  }

  private clearRefreshCookie(res: Response) {
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    });
  }

  register = async (req: Request, res: Response) => {
    const tokens = await authService.register(req.body);
    this.setRefreshCookie(res, tokens.refreshToken);
    res.status(201).json({ success: true, data: tokens });
  };

  login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const tokens = await authService.login(email, password);
    this.setRefreshCookie(res, tokens.refreshToken);
    res.json({ success: true, data: tokens });
  };

  refresh = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (!refreshToken) {
      throw new AppError('Refresh token required', 400, 'REFRESH_TOKEN_REQUIRED');
    }
    const tokens = await authService.refresh(refreshToken);
    this.setRefreshCookie(res, tokens.refreshToken);
    res.json({ success: true, data: tokens });
  };

  me = async (req: Request, res: Response) => {
    const user = await authService.me(req.user!.id);
    res.json({ success: true, data: user });
  };

  updateProfile = async (req: Request, res: Response) => {
    const user = await authService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, data: user });
  };

  changePassword = async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user!.id, currentPassword, newPassword);
    res.json({ success: true, message: 'Password changed successfully' });
  };

  logout = async (req: Request, res: Response) => {
    await authService.logout(req.user!.id);
    this.clearRefreshCookie(res);
    res.json({ success: true, message: 'Logged out successfully' });
  };
}

export const authController = new AuthController();