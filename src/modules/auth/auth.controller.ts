import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { RegisterDonorInput, RegisterHospitalInput, LoginInput, RefreshInput } from './auth.validation';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as RegisterDonorInput | RegisterHospitalInput;
    let user;
    if (body.role === 'DONOR') {
      user = await authService.registerDonor(body as RegisterDonorInput);
    } else {
      user = await authService.registerHospital(body as RegisterHospitalInput);
    }
    res.status(201).json({ message: 'Registration successful', data: user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authService.login(req.body as LoginInput);
    res.json({ message: 'Login successful', data: result });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body as RefreshInput;
    const tokens = await authService.refreshAccessToken(refreshToken);
    res.json({ message: 'Token refreshed', data: tokens });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body as RefreshInput;
    await authService.logout(refreshToken);
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}
