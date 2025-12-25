import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('Utils', () => {
  describe('cn (className utility)', () => {
    it('should merge class names', () => {
      const result = cn('text-red-500', 'bg-blue-500');
      expect(result).toBe('text-red-500 bg-blue-500');
    });

    it('should handle conditional classes', () => {
      const result = cn('base', true && 'conditional', false && 'not-included');
      expect(result).toBe('base conditional');
    });

    it('should merge conflicting Tailwind classes correctly', () => {
      const result = cn('p-4', 'p-2');
      expect(result).toBe('p-2');
    });

    it('should handle arrays', () => {
      const result = cn(['text-red-500', 'bg-blue-500']);
      expect(result).toBe('text-red-500 bg-blue-500');
    });
  });
});
