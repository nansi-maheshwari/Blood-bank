import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { parseBloodGroup, displayBloodGroup } from '../../utils/bloodGroup.util';
import { UpdateHospitalProfileInput, CreateBloodRequestInput } from './hospital.validation';

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { hospitalProfile: true },
  });

  if (!user || !user.hospitalProfile) throw new AppError('Hospital profile not found', 404);

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    profile: user.hospitalProfile,
  };
}

export async function updateProfile(userId: string, input: UpdateHospitalProfileInput) {
  const profile = await prisma.hospitalProfile.findUnique({ where: { userId } });
  if (!profile) throw new AppError('Hospital profile not found', 404);

  return prisma.hospitalProfile.update({
    where: { userId },
    data: {
      hospitalName:  input.hospitalName  ?? undefined,
      address:       input.address       ?? undefined,
      city:          input.city          ?? undefined,
      state:         input.state         ?? undefined,
      lat:           input.lat  !== undefined ? input.lat  : undefined,
      lng:           input.lng  !== undefined ? input.lng  : undefined,
      contactPerson: input.contactPerson ?? undefined,
      contactPhone:  input.contactPhone  ?? undefined,
    },
  });
}

export async function createBloodRequest(userId: string, input: CreateBloodRequestInput) {
  const bloodGroup = parseBloodGroup(input.bloodGroup);
  if (!bloodGroup) throw new AppError('Invalid blood group', 400);

  const request = await prisma.bloodRequest.create({
    data: {
      hospitalUserId: userId,
      bloodGroup,
      unitsRequested: input.unitsRequested,
      priority: input.priority,
      notes: input.notes ?? null,
    },
  });

  return { ...request, bloodGroup: displayBloodGroup(request.bloodGroup) };
}

export async function getRequests(userId: string) {
  const requests = await prisma.bloodRequest.findMany({
    where: { hospitalUserId: userId },
    orderBy: { createdAt: 'desc' },
  });

  return requests.map((r) => ({ ...r, bloodGroup: displayBloodGroup(r.bloodGroup) }));
}

export async function cancelRequest(userId: string, requestId: string) {
  const request = await prisma.bloodRequest.findFirst({
    where: { id: requestId, hospitalUserId: userId },
  });

  if (!request) throw new AppError('Blood request not found', 404);

  if (request.status !== 'PENDING') {
    throw new AppError(`Cannot cancel a request that is already ${request.status}`, 409);
  }

  const updated = await prisma.bloodRequest.update({
    where: { id: requestId },
    data: { status: 'CANCELLED' },
  });

  return { ...updated, bloodGroup: displayBloodGroup(updated.bloodGroup) };
}
