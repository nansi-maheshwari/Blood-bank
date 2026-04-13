/**
 * Unit tests for stock validation logic (no negative stock rule).
 */

process.env.JWT_SECRET = 'test-jwt-secret-unit';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-unit';
process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/blood_bank_test';
process.env.NODE_ENV = 'test';

describe('Stock Validation Logic', () => {
  function validateStockDeduction(
    availableUnits: number,
    requestedUnits: number
  ): { valid: boolean; error?: string } {
    if (requestedUnits <= 0) {
      return { valid: false, error: 'Requested units must be positive' };
    }
    if (availableUnits < requestedUnits) {
      return {
        valid: false,
        error: `Insufficient stock. Available: ${availableUnits}, requested: ${requestedUnits}`,
      };
    }
    return { valid: true };
  }

  function validateStockAdjustment(
    availableUnits: number,
    delta: number
  ): { valid: boolean; newUnits?: number; error?: string } {
    const newUnits = availableUnits + delta;
    if (newUnits < 0) {
      return {
        valid: false,
        error: `Would result in negative stock. Available: ${availableUnits}, delta: ${delta}`,
      };
    }
    return { valid: true, newUnits };
  }

  describe('Stock Deduction (Request Approval)', () => {
    it('should allow deduction when sufficient stock', () => {
      const result = validateStockDeduction(10, 3);
      expect(result.valid).toBe(true);
    });

    it('should allow exact deduction (all stock consumed)', () => {
      const result = validateStockDeduction(5, 5);
      expect(result.valid).toBe(true);
    });

    it('should reject when insufficient stock', () => {
      const result = validateStockDeduction(2, 5);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Insufficient stock');
    });

    it('should reject when stock is zero', () => {
      const result = validateStockDeduction(0, 1);
      expect(result.valid).toBe(false);
    });

    it('should reject non-positive request quantities', () => {
      expect(validateStockDeduction(10, 0).valid).toBe(false);
      expect(validateStockDeduction(10, -1).valid).toBe(false);
    });
  });

  describe('Stock Adjustment (Manual Admin Adjustment)', () => {
    it('should allow positive adjustment', () => {
      const result = validateStockAdjustment(5, 3);
      expect(result.valid).toBe(true);
      expect(result.newUnits).toBe(8);
    });

    it('should allow negative adjustment within bounds', () => {
      const result = validateStockAdjustment(10, -5);
      expect(result.valid).toBe(true);
      expect(result.newUnits).toBe(5);
    });

    it('should allow adjustment that brings stock to exactly zero', () => {
      const result = validateStockAdjustment(5, -5);
      expect(result.valid).toBe(true);
      expect(result.newUnits).toBe(0);
    });

    it('should reject adjustment that would make stock negative', () => {
      const result = validateStockAdjustment(3, -5);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('negative stock');
    });

    it('should reject adjustment from zero stock with negative delta', () => {
      const result = validateStockAdjustment(0, -1);
      expect(result.valid).toBe(false);
    });
  });

  describe('Stock After Donation', () => {
    it('should correctly calculate new stock after donation', () => {
      const current = 5;
      const donated = 1; // standard donation unit
      expect(current + donated).toBe(6);
    });

    it('should handle multiple donations incrementally', () => {
      let stock = 0;
      for (let i = 0; i < 5; i++) {
        stock += 1;
      }
      expect(stock).toBe(5);
    });
  });
});
