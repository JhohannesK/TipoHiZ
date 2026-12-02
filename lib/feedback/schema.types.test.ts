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

describe('feedbackBodySchema field types', () => {
   it.each(['page', 'theme', 'mode', 'userAgent'] as const)(
      'should reject a non-string context.%s',
      (field) => {
         for (const value of [null, 1, true, { href: '/' }]) {
            expect(
               feedbackBodySchema.safeParse(
                  validBody({
                     context: {
                        page: '/',
                        theme: 'light-orange',
                        mode: 'time 30',
                        userAgent: 'TestAgent',
                        [field]: value,
                     },
                  })
               ).success
            ).toBe(false);
         }
      }
   );

   it('should reject omitted elapsedMs so the speed gate cannot be skipped', () => {
      const { elapsedMs: _omitted, ...body } = validBody();

      expect(_omitted).toBe(5_000);
      expect(feedbackBodySchema.safeParse(body).success).toBe(false);
   });

   it('should reject omitted message', () => {
      const { message: _omitted, ...body } = validBody();

      expect(_omitted).toBeDefined();
      expect(feedbackBodySchema.safeParse(body).success).toBe(false);
   });

   it('should reject omitted context', () => {
      const { context: _omitted, ...body } = validBody();

      expect(_omitted).toBeDefined();
      expect(feedbackBodySchema.safeParse(body).success).toBe(false);
   });

   it('should reject a numeric email instead of coercing it', () => {
      expect(
         feedbackBodySchema.safeParse(validBody({ email: 1 })).success
      ).toBe(false);
   });
});
