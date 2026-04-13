import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import * as adminService from './admin.service';
import { RejectRequestInput, AdjustStockInput } from './admin.validation';
import { RequestStatus } from '@prisma/client';

export async function getStock(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.getStock();
    res.json({ message: 'Blood stock retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function getStockMovements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.getStockMovements();
    res.json({ message: 'Stock movements retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function adjustStock(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.adjustStock(req.user!.userId, req.body as AdjustStockInput);
    res.json({ message: 'Stock adjusted', data });
  } catch (err) {
    next(err);
  }
}

export async function getRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const status = req.query.status as RequestStatus | undefined;
    const data = await adminService.getRequests(status);
    res.json({ message: 'Requests retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function approveRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.approveRequest(req.user!.userId, req.params.id);
    res.json({ message: 'Request approved', data });
  } catch (err) {
    next(err);
  }
}

export async function rejectRequest(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.rejectRequest(req.user!.userId, req.params.id, req.body as RejectRequestInput);
    res.json({ message: 'Request rejected', data });
  } catch (err) {
    next(err);
  }
}

export async function getAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const status = req.query.status as string | undefined;
    const data = await adminService.getAppointments(status);
    res.json({ message: 'Appointments retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function completeAppointment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.completeAppointment(req.user!.userId, req.params.id);
    res.json({ message: 'Appointment completed, donation recorded', data });
  } catch (err) {
    next(err);
  }
}

export async function getDonors(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.getDonors();
    res.json({ message: 'Donors retrieved', data });
  } catch (err) {
    next(err);
  }
}

export async function getHospitals(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await adminService.getHospitals();
    res.json({ message: 'Hospitals retrieved', data });
  } catch (err) {
    next(err);
  }
}
