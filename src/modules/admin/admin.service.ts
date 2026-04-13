import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { displayBloodGroup, parseBloodGroup } from '../../utils/bloodGroup.util';
import { RejectRequestInput, AdjustStockInput } from './admin.validation';
import { RequestStatus } from '@prisma/client';

export async function getStock() {
  const stock = await prisma.bloodStock.findMany({ orderBy: { bloodGroup: 'asc' } });
  return stock.map((s) => ({ ...s, bloodGroup: displayBloodGroup(s.bloodGroup) }));
}

export async function getStockMovements() {
  const movements = await prisma.stockMovement.findMany({
    orderBy: { performedAt: 'desc' },
    include: {
      performedBy: { select: { email: true, role: true } },
    },
  });
  return movements.map((m) => ({ ...m, bloodGroup: displayBloodGroup(m.bloodGroup) }));
}

export async function adjustStock(adminId: string, input: AdjustStockInput) {
  const bloodGroup = parseBloodGroup(input.bloodGroup);
  if (!bloodGroup) throw new AppError('Invalid blood group', 400);

  const result = await prisma.$transaction(async (tx) => {
    const stock = await tx.bloodStock.findUnique({ where: { bloodGroup } });
    if (!stock) throw new AppError('Blood stock record not found', 404);

    const newTotal = stock.availableUnits + input.unitsDelta;
    if (newTotal < 0) {
      throw new AppError(
        `Insufficient stock. Available: ${stock.availableUnits}, tried to remove: ${Math.abs(input.unitsDelta)}`,
        422
      );
    }

    const updated = await tx.bloodStock.update({
      where: { bloodGroup },
      data: { availableUnits: newTotal },
    });

    await tx.stockMovement.create({
      data: {
        bloodGroup,
        unitsDelta: input.unitsDelta,
        reason: 'ADJUSTMENT',
        refType: 'MANUAL',
        performedById: adminId,
      },
    });

    return updated;
  });

  return { ...result, bloodGroup: displayBloodGroup(result.bloodGroup) };
}

export async function getRequests(status?: RequestStatus) {
  const requests = await prisma.bloodRequest.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: 'desc' },
    include: {
      hospital: {
        select: {
          email: true,
          hospitalProfile: { select: { hospitalName: true } },
        },
      },
    },
  });
  return requests.map((r) => ({ ...r, bloodGroup: displayBloodGroup(r.bloodGroup) }));
}

export async function approveRequest(adminId: string, requestId: string) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.bloodRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new AppError('Blood request not found', 404);
    if (request.status !== 'PENDING') {
      throw new AppError(`Request is already ${request.status}`, 409);
    }

    const stock = await tx.bloodStock.findUnique({ where: { bloodGroup: request.bloodGroup } });
    if (!stock) throw new AppError('Blood stock not found', 404);

    if (stock.availableUnits < request.unitsRequested) {
      throw new AppError(
        `Insufficient stock. Available: ${stock.availableUnits}, requested: ${request.unitsRequested}`,
        422
      );
    }

    await tx.bloodStock.update({
      where: { bloodGroup: request.bloodGroup },
      data: { availableUnits: stock.availableUnits - request.unitsRequested },
    });

    await tx.stockMovement.create({
      data: {
        bloodGroup:     request.bloodGroup,
        unitsDelta:    -request.unitsRequested,
        reason:        'REQUEST_APPROVAL',
        refType:       'BLOOD_REQUEST',
        refId:          requestId,
        performedById:  adminId,
      },
    });

    const approved = await tx.bloodRequest.update({
      where: { id: requestId },
      data: { status: 'APPROVED', decidedAt: new Date(), decidedById: adminId },
    });

    return { ...approved, bloodGroup: displayBloodGroup(approved.bloodGroup) };
  });
}

export async function rejectRequest(adminId: string, requestId: string, _input: RejectRequestInput) {
  const request = await prisma.bloodRequest.findUnique({ where: { id: requestId } });
  if (!request) throw new AppError('Blood request not found', 404);
  if (request.status !== 'PENDING') {
    throw new AppError(`Request is already ${request.status}`, 409);
  }

  const rejected = await prisma.bloodRequest.update({
    where: { id: requestId },
    data: { status: 'REJECTED', decidedAt: new Date(), decidedById: adminId },
  });

  return { ...rejected, bloodGroup: displayBloodGroup(rejected.bloodGroup) };
}

export async function getAppointments(status?: string) {
  return prisma.appointment.findMany({
    where: status ? { status: status as import('@prisma/client').AppointmentStatus } : {},
    orderBy: { appointmentDateTime: 'asc' },
    include: {
      donor: {
        select: {
          email: true,
          donorProfile: { select: { name: true, bloodGroup: true, phone: true } },
        },
      },
    },
  });
}

export async function completeAppointment(adminId: string, appointmentId: string) {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new AppError('Appointment not found', 404);
    if (appointment.status !== 'SCHEDULED') {
      throw new AppError(`Appointment is already ${appointment.status}`, 409);
    }

    const donorProfile = await tx.donorProfile.findUnique({
      where: { userId: appointment.donorUserId },
    });
    if (!donorProfile) throw new AppError('Donor profile not found', 404);

    const bloodGroup = donorProfile.bloodGroup;

    const donation = await tx.donation.create({
      data: {
        donorUserId:   appointment.donorUserId,
        appointmentId: appointment.id,
        bloodGroup,
        units: 1,
        status: 'SUCCESS',
      },
    });

    await tx.bloodStock.upsert({
      where: { bloodGroup },
      update: { availableUnits: { increment: 1 } },
      create: { bloodGroup, availableUnits: 1 },
    });

    await tx.stockMovement.create({
      data: {
        bloodGroup,
        unitsDelta:    1,
        reason:        'DONATION',
        refType:       'DONATION',
        refId:          donation.id,
        performedById:  adminId,
      },
    });

    await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: 'COMPLETED' },
    });

    return {
      appointment: { id: appointmentId, status: 'COMPLETED' },
      donation: { ...donation, bloodGroup: displayBloodGroup(donation.bloodGroup) },
    };
  });
}

export async function getDonors() {
  const donors = await prisma.user.findMany({
    where: { role: 'DONOR' },
    include: { donorProfile: true },
    orderBy: { createdAt: 'desc' },
  });

  return donors.map(({ passwordHash: _, ...d }) => ({
    ...d,
    donorProfile: d.donorProfile
      ? { ...d.donorProfile, bloodGroup: displayBloodGroup(d.donorProfile.bloodGroup) }
      : null,
  }));
}

export async function getHospitals() {
  const hospitals = await prisma.user.findMany({
    where: { role: 'HOSPITAL' },
    include: { hospitalProfile: true },
    orderBy: { createdAt: 'desc' },
  });

  return hospitals.map(({ passwordHash: _, ...h }) => h);
}
