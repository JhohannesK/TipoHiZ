// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { enforceFeedbackRate } from '@/lib/feedback/rate-limit';
import { POST } from './route';

vi.mock('@/lib/feedback/rate-limit', () => ({
   enforceFeedbackRate: vi.fn(),
}));

const enforce = vi.mocked(enforceFeedbackRate);

const envKeys = [
   'RESEND_API_KEY',
   'FEEDBACK_TO_EMAIL',
   'FEEDBACK_FROM_EMAIL',
] as const;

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

function post(body: unknown, headers?: HeadersInit): Request {
   return new Request('http://localhost/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
   });
}

describe('POST /api/feedback message bounds', () => {
   beforeEach(() => {
      enforce.mockReset();
      enforce.mockResolvedValue('ok');
      for (const key of envKeys) {
         delete process.env[key];
      }
      process.env.RESEND_API_KEY = 'test-resend-key';
      process.env.FEEDBACK_TO_EMAIL = 'kdomeh@mail.grokbot.com';
      process.env.FEEDBACK_FROM_EMAIL = 'feedback@tipohiz.test';
      vi.stubGlobal(
         'fetch',
         vi
            .fn()
            .mockResolvedValue(
               new Response(JSON.stringify({ id: 'email_1' }), { status: 200 })
            )
      );
   });

   it.each([
      ['exactly 10 characters', 'abcdefghij'],
      ['exactly 2000 characters', 'a'.repeat(2000)],
      ['trims to 10', `   ${'abcdefghij'}   `],
      ['trims a trailing space off 2001 down to 2000', `${'a'.repeat(2000)} `],
   ])('should send a %s message', async (_label, message) => {
      const response = await POST(post(validBody({ message })));

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
      expect(fetch).toHaveBeenCalledTimes(1);
   });

   it.each([
      ['9 characters', 'abcdefghi'],
      ['trims below 10', '         ab'],
   ])('should reject a %s message with 400', async (_label, message) => {
      const response = await POST(post(validBody({ message })));

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'Invalid feedback' });
      expect(fetch).not.toHaveBeenCalled();
   });
});
