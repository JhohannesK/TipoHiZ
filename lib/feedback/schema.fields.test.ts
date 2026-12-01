import { describe, expect, it } from 'vitest';
import { feedbackBodySchema } from './schema';

function validBody(overrides: Record<string, unknown> = {}) {
   return {
      message: 'The caret jumps after a restart on words mode.',
      email: 'person@example.com',
      elapsedMs: 5_000,
      context: {
         page: '/',
         theme: 'light-orange',
         mode: 'time 30',
         userAgent: 'TestAgent',
      },
      ...overrides,
   };
}

const completeContext = {
   page: '/',
   theme: 'light-orange',
   mode: 'time 30',
   userAgent: 'TestAgent',
};

describe('feedbackBodySchema email max', () => {
   it('should accept an email at the 254-character RFC limit', () => {
      const email = `${'a'.repeat(64)}@${'b'.repeat(185)}.com`;

      expect(email).toHaveLength(254);
      expect(feedbackBodySchema.safeParse(validBody({ email })).success).toBe(
         true
      );
   });

   it('should reject an email longer than 254 characters', () => {
      const email = `${'a'.repeat(64)}@${'b'.repeat(186)}.com`;

      expect(email).toHaveLength(255);
      expect(feedbackBodySchema.safeParse(validBody({ email })).success).toBe(
         false
      );
   });

   it('should reject a null email instead of treating it as omitted', () => {
      expect(
         feedbackBodySchema.safeParse(validBody({ email: null })).success
      ).toBe(false);
   });
});

describe('feedbackBodySchema context fields', () => {
   it.each(['page', 'theme', 'mode', 'userAgent'] as const)(
      'should reject a context missing %s',
      (field) => {
         const { [field]: _omitted, ...context } = completeContext;

         expect(_omitted).toBeDefined();
         expect(
            feedbackBodySchema.safeParse(validBody({ context })).success
         ).toBe(false);
      }
   );

   it('should accept empty context strings so a blank theme or UA does not 400', () => {
      const parsed = feedbackBodySchema.safeParse(
         validBody({
            context: { page: '', theme: '', mode: '', userAgent: '' },
         })
      );

      expect(parsed.success).toBe(true);
      if (parsed.success) {
         expect(parsed.data.context).toEqual({
            page: '',
            theme: '',
            mode: '',
            userAgent: '',
         });
      }
   });
});

describe('feedbackBodySchema elapsedMs type', () => {
   it.each([
      ['a numeric string', '5000'],
      ['true', true],
      ['false', false],
   ])(
      'should reject %s elapsedMs so coerce cannot skip the speed gate',
      (_label, elapsedMs) => {
         expect(
            feedbackBodySchema.safeParse(validBody({ elapsedMs })).success
         ).toBe(false);
      }
   );
});

describe('feedbackBodySchema body shape', () => {
   it.each([null, [], 'feedback', 1])(
      'should reject a non-object body %j',
      (body) => {
         expect(feedbackBodySchema.safeParse(body).success).toBe(false);
      }
   );
});
