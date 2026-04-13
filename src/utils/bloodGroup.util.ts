import { BloodGroup } from '@prisma/client';

const toDisplay: Record<BloodGroup, string> = {
  A_POS: 'A+',   A_NEG: 'A-',
  B_POS: 'B+',   B_NEG: 'B-',
  AB_POS: 'AB+', AB_NEG: 'AB-',
  O_POS: 'O+',   O_NEG: 'O-',
};

const fromDisplay: Record<string, BloodGroup> = {
  'A+': BloodGroup.A_POS,   'A-': BloodGroup.A_NEG,
  'B+': BloodGroup.B_POS,   'B-': BloodGroup.B_NEG,
  'AB+': BloodGroup.AB_POS, 'AB-': BloodGroup.AB_NEG,
  'O+': BloodGroup.O_POS,   'O-': BloodGroup.O_NEG,
};

export const VALID_BLOOD_GROUPS = Object.keys(fromDisplay);

export function displayBloodGroup(bg: BloodGroup): string {
  return toDisplay[bg];
}

export function parseBloodGroup(display: string): BloodGroup | null {
  return fromDisplay[display] ?? null;
}
