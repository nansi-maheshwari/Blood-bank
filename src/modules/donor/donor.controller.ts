import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as donorService from './donor.service';
import { UpdateDonorProfileInput, BookAppointmentInput } from './donor.validation';

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await donorService.getProfile(req.user!.userId);
    res.json({ message: 'Profile retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await donorService.updateProfile(req.user!.userId, req.body as UpdateDonorProfileInput);
    res.json({ message: 'Profile updated', data });
  } catch (err) {
    next(err);
  }
}

export async function bookAppointment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await donorService.bookAppointment(req.user!.userId, req.body as BookAppointmentInput);
    res.status(201).json({ message: 'Appointment booked', data });
  } catch (err) {
    next(err);
  }
}

export async function getAppointments(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await donorService.getAppointments(req.user!.userId);
    res.json({ message: 'Appointments retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function getDonations(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await donorService.getDonations(req.user!.userId);
    res.json({ message: 'Donations retrieved', data });
  } catch (err) {
    next(err);
  }
}
