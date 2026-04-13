import { prisma } from '../../config/database';
import { hashPassword, verifyPassword } from '../../utils/hash.util';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.util';
import { AppError } from '../../utils/AppError';
import { parseBloodGroup } from '../../utils/bloodGroup.util';
import { RegisterDonorInput, RegisterHospitalInput, LoginInput } from './auth.validation';

export async function registerDonor(input: RegisterDonorInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError('Email already in use', 409);

  const bloodGroup = parseBloodGroup(input.bloodGroup);
  if (!bloodGroup) throw new AppError('Invalid blood group', 400);

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: 'DONOR',
      donorProfile: {
        create: {
          name: input.name,
          phone: input.phone,
          bloodGroup,
          dob: input.dob ? new Date(input.dob) : null,
          address: input.address ?? null,
        },
      },
    },
    include: { donorProfile: true },
  });

  return stripPassword(user);
}

export async function registerHospital(input: RegisterHospitalInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError('Email already in use', 409);

  const existingLicense = await prisma.hospitalProfile.findUnique({
    where: { licenseId: input.licenseId },
  });
  if (existingLicense) throw new AppError('License ID already registered', 409);

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: 'HOSPITAL',
      hospitalProfile: {
        create: {
          hospitalName: input.hospitalName,
          licenseId: input.licenseId,
          address: input.address,
          city: input.city,
          state: input.state,
          lat: input.lat ?? null,
          lng: input.lng ?? null,
          contactPerson: input.contactPerson,
          contactPhone: input.contactPhone,
        },
      },
    },
    include: { hospitalProfile: true },
  });

  return stripPassword(user);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new AppError('Invalid email or password', 401);

  const isPasswordCorrect = await verifyPassword(input.password, user.passwordHash);
  if (!isPasswordCorrect) throw new AppError('Invalid email or password', 401);

  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, user.role);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  });

  return { accessToken, refreshToken, user: stripPassword(user) };
}

export async function refreshAccessToken(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError('Refresh token expired or revoked', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user) throw new AppError('User not found', 401);

  await prisma.refreshToken.delete({ where: { token: refreshToken } });

  const newAccessToken = signAccessToken(user.id, user.role);
  const newRefreshToken = signRefreshToken(user.id, user.role);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.refreshToken.create({
    data: { token: newRefreshToken, userId: user.id, expiresAt },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logout(refreshToken: string) {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}

function stripPassword(user: { id: string; email: string; role: string; createdAt: Date }) {
  return { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt };
}
