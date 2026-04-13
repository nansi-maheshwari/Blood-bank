import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as hospitalService from './hospital.service';
import { UpdateHospitalProfileInput, CreateBloodRequestInput } from './hospital.validation';

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await hospitalService.getProfile(req.user!.userId);
    res.json({ message: 'Profile retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await hospitalService.updateProfile(req.user!.userId, req.body as UpdateHospitalProfileInput);
    res.json({ message: 'Profile updated', data });
  } catch (err) {
    next(err);
  }
}

export async function createRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await hospitalService.createBloodRequest(req.user!.userId, req.body as CreateBloodRequestInput);
    res.status(201).json({ message: 'Blood request submitted', data });
  } catch (err) {
    next(err);
  }
}

export async function getRequests(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await hospitalService.getRequests(req.user!.userId);
    res.json({ message: 'Requests retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function cancelRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await hospitalService.cancelRequest(req.user!.userId, req.params.id);
    res.json({ message: 'Request cancelled', data });
  } catch (err) {
    next(err);
  }
}
