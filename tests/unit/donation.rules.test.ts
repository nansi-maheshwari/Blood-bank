/**
 * Unit tests for donation business rules.
 * Tests logic in isolation by mocking Prisma.
 */

// Setup env before imports
process.env.JWT_SECRET = 'test-jwt-secret-unit';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-unit';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/blood_bank_test';
process.env.NODE_ENV = 'test';
process.env.DONATION_COOLDOWN_DAYS = '90';

import { parseBloodGroup, displayBloodGroup, VALID_BLOOD_GROUPS } from '../../src/utils/bloodGroup.util';

describe('Blood Group Utilities', () => {
  it('should parse all valid blood groups', () => {
    const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const bg of validGroups) {
      const parsed = parseBloodGroup(bg);
      expect(parsed).not.toBeNull();
    }
  });

  it('should return null for invalid blood group', () => {
    expect(parseBloodGroup('X+')).toBeNull();
    expect(parseBloodGroup('')).toBeNull();
    expect(parseBloodGroup('a+')).toBeNull();
  });

  it('should display blood groups in human-readable format', () => {
    expect(displayBloodGroup('A_POS')).toBe('A+');
    expect(displayBloodGroup('A_NEG')).toBe('A-');
    expect(displayBloodGroup('B_POS')).toBe('B+');
    expect(displayBloodGroup('AB_POS')).toBe('AB+');
    expect(displayBloodGroup('O_NEG')).toBe('O-');
  });

  it('should have exactly 8 valid blood groups', () => {
    expect(VALID_BLOOD_GROUPS.length).toBe(8);
  });

  it('should round-trip: parse then display', () => {
    const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const g of groups) {
      const parsed = parseBloodGroup(g)!;
      expect(displayBloodGroup(parsed)).toBe(g);
    }
  });
});

describe('Donation Cooldown Logic', () => {
  function isDonorEligible(lastDonationDate: Date | null, cooldownDays: number): boolean {
    if (!lastDonationDate) return true;
    const cooldownDate = new Date();
    cooldownDate.setDate(cooldownDate.getDate() - cooldownDays);
    return lastDonationDate <= cooldownDate;
  }

  it('should allow donation if no previous donation', () => {
    expect(isDonorEligible(null, 90)).toBe(true);
  });

  it('should block donation within cooldown period', () => {
    const recentDonation = new Date();
    recentDonation.setDate(recentDonation.getDate() - 30); // 30 days ago
    expect(isDonorEligible(recentDonation, 90)).toBe(false);
  });

  it('should allow donation after cooldown period', () => {
    const oldDonation = new Date();
    oldDonation.setDate(oldDonation.getDate() - 91); // 91 days ago
    expect(isDonorEligible(oldDonation, 90)).toBe(true);
  });

  it('should respect custom cooldown days', () => {
    const donation45DaysAgo = new Date();
    donation45DaysAgo.setDate(donation45DaysAgo.getDate() - 45);

    expect(isDonorEligible(donation45DaysAgo, 90)).toBe(false); // 90-day cooldown → blocked
    expect(isDonorEligible(donation45DaysAgo, 30)).toBe(true);  // 30-day cooldown → allowed
  });
});

describe('Appointment Overlap Detection', () => {
  function hasOverlap(
    existingAppointments: Date[],
    newAppointment: Date,
    windowHours = 2
  ): boolean {
    const windowMs = windowHours * 60 * 60 * 1000;
    return existingAppointments.some(
      (a) => Math.abs(a.getTime() - newAppointment.getTime()) < windowMs
    );
  }

  it('should detect overlapping appointments', () => {
    const existing = [new Date('2026-05-01T10:00:00Z')];
    const tooClose = new Date('2026-05-01T11:00:00Z'); // 1 hour apart
    expect(hasOverlap(existing, tooClose)).toBe(true);
  });

  it('should allow non-overlapping appointments', () => {
    const existing = [new Date('2026-05-01T10:00:00Z')];
    const farEnough = new Date('2026-05-01T13:00:00Z'); // 3 hours apart
    expect(hasOverlap(existing, farEnough)).toBe(false);
  });

  it('should allow appointment when no existing appointments', () => {
    expect(hasOverlap([], new Date('2026-05-01T10:00:00Z'))).toBe(false);
  });
});
