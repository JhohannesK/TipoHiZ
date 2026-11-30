import { describe, expect, it } from 'vitest';
import {
   MESSAGE_MAX_LENGTH,
   MESSAGE_MIN_LENGTH,
   feedbackBodySchema,
} from './schema';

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

describe('feedbackBodySchema message trim', () => {
   it('should reject a whitespace-only message even when raw length meets the minimum', () => {
      const spaces = ' '.repeat(MESSAGE_MIN_LENGTH);

      expect(spaces).toHaveLength(MESSAGE_MIN_LENGTH);
      expect(
         feedbackBodySchema.safeParse(validBody({ message: spaces })).success
      ).toBe(false);
   });

   it('should accept a message that meets the minimum only after trim', () => {
      const parsed = feedbackBodySchema.safeParse(
         validBody({ message: `  ${'a'.repeat(MESSAGE_MIN_LENGTH)}  ` })
      );

      expect(parsed.success).toBe(true);
      if (parsed.success) {
         expect(parsed.data.message).toBe('a'.repeat(MESSAGE_MIN_LENGTH));
      }
   });

   it('should measure max length after trim so trailing spaces do not 400 a full message', () => {
      const parsed = feedbackBodySchema.safeParse(
         validBody({ message: `  ${'a'.repeat(MESSAGE_MAX_LENGTH)}  ` })
      );

      expect(parsed.success).toBe(true);
      if (parsed.success) {
         expect(parsed.data.message).toHaveLength(MESSAGE_MAX_LENGTH);
      }
   });
});

describe('feedbackBodySchema email', () => {
   it('should accept an omitted email so guests can send without a reply address', () => {
      const { email, ...withoutEmail } = validBody();

      expect(email).toBe('person@example.com');
      expect(feedbackBodySchema.safeParse(withoutEmail).success).toBe(true);
   });

   it('should accept an empty email and keep it empty after trim', () => {
      const parsed = feedbackBodySchema.safeParse(validBody({ email: '   ' }));

      expect(parsed.success).toBe(true);
      if (parsed.success) {
         expect(parsed.data.email).toBe('');
      }
   });
});

describe('feedbackBodySchema context', () => {
   it('should reject a context field over 300 characters', () => {
      const parsed = feedbackBodySchema.safeParse(
         validBody({
            context: {
               page: '/',
               theme: 'light-orange',
               mode: 'time 30',
               userAgent: 'u'.repeat(301),
            },
         })
      );

      expect(parsed.success).toBe(false);
   });

   it('should reject a missing context object', () => {
      const { context, ...withoutContext } = validBody();

      expect(context).toBeDefined();
      expect(feedbackBodySchema.safeParse(withoutContext).success).toBe(false);
   });
});

describe('feedbackBodySchema extra keys', () => {
   it('should still parse when the client includes an empty website honeypot', () => {
      const parsed = feedbackBodySchema.safeParse(validBody({ website: '' }));

      expect(parsed.success).toBe(true);
      if (parsed.success) {
         expect(parsed.data).not.toHaveProperty('website');
      }
   });
});
