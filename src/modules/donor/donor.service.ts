import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { parseBloodGroup, displayBloodGroup } from '../../utils/bloodGroup.util';
import { UpdateDonorProfileInput, BookAppointmentInput } from './donor.validation';
import { env } from '../../config/env';

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { donorProfile: true },
  });

  if (!user || !user.donorProfile) throw new AppError('Donor profile not found', 404);

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    profile: {
      ...user.donorProfile,
      bloodGroup: displayBloodGroup(user.donorProfile.bloodGroup),
    },
  };
}

export async function updateProfile(userId: string, input: UpdateDonorProfileInput) {
  const profile = await prisma.donorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError('Donor profile not found', 404);

  const bloodGroup = input.bloodGroup ? parseBloodGroup(input.bloodGroup) : undefined;
  if (input.bloodGroup && !bloodGroup) throw new AppError('Invalid blood group', 400);

  const updated = await prisma.donorProfile.update({
    where: { userId },
    data: {
      name:       input.name       ?? undefined,
      phone:      input.phone      ?? undefined,
      bloodGroup: bloodGroup       ?? undefined,
      dob:        input.dob !== undefined ? (input.dob ? new Date(input.dob) : null) : undefined,
      address:    input.address !== undefined ? input.address : undefined,
    },
  });

  return { ...updated, bloodGroup: displayBloodGroup(updated.bloodGroup) };
}

export async function bookAppointment(userId: string, input: BookAppointmentInput) {
  const profile = await prisma.donorProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError('Donor profile not found', 404);

  const appointmentDate = new Date(input.appointmentDateTime);

  const twoHoursMs = 2 * 60 * 60 * 1000;
  const windowStart = new Date(appointmentDate.getTime() - twoHoursMs);
  const windowEnd   = new Date(appointmentDate.getTime() + twoHoursMs);

  const overlap = await prisma.appointment.findFirst({
    where: {
      donorUserId: userId,
      status: 'SCHEDULED',
      appointmentDateTime: { gte: windowStart, lte: windowEnd },
    },
  });
  if (overlap) {
    throw new AppError('You already have an appointment within 2 hours of this time', 409);
  }

  const cooldownDays = env.DONATION_COOLDOWN_DAYS;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - cooldownDays);

  const recentDonation = await prisma.donation.findFirst({
    where: {
      donorUserId: userId,
      status: 'SUCCESS',
      donatedAt: { gte: cutoffDate },
    },
    orderBy: { donatedAt: 'desc' },
  });

  if (recentDonation) {
    const nextEligibleDate = new Date(recentDonation.donatedAt);
    nextEligibleDate.setDate(nextEligibleDate.getDate() + cooldownDays);
    throw new AppError(
      `You cannot donate again until ${nextEligibleDate.toISOString().split('T')[0]}`,
      409
    );
  }

  const appointment = await prisma.appointment.create({
    data: { donorUserId: userId, appointmentDateTime: appointmentDate },
  });

  return appointment;
}

export async function getAppointments(userId: string) {
  return prisma.appointment.findMany({
    where: { donorUserId: userId },
    orderBy: { appointmentDateTime: 'desc' },
  });
}

export async function getDonations(userId: string) {
  const donations = await prisma.donation.findMany({
    where: { donorUserId: userId },
    orderBy: { donatedAt: 'desc' },
  });

  return donations.map((d) => ({ ...d, bloodGroup: displayBloodGroup(d.bloodGroup) }));
}
