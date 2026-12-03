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

function post(body: unknown): Request {
   return new Request('http://localhost/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
   });
}

describe('POST /api/feedback leftover gates', () => {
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

   it('should pretend success for fractional elapsedMs under 3 seconds', async () => {
      const response = await POST(post(validBody({ elapsedMs: 2999.9 })));

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
      expect(fetch).not.toHaveBeenCalled();
      expect(enforce).not.toHaveBeenCalled();
   });

   it('should send when fractional elapsedMs is just over 3 seconds', async () => {
      const response = await POST(post(validBody({ elapsedMs: 3000.25 })));

      expect(response.status).toBe(200);
      expect(fetch).toHaveBeenCalledTimes(1);
   });

   it('should send without reply_to when email is omitted', async () => {
      const { email: _omitted, ...body } = validBody();

      expect(_omitted).toBe('person@example.com');
      const response = await POST(post(body));

      expect(response.status).toBe(200);
      const payload = JSON.parse(
         String(vi.mocked(fetch).mock.calls[0]?.[1]?.body)
      ) as { reply_to?: string; html: string; text: string };
      expect(payload.reply_to).toBeUndefined();
      expect(payload.text).toContain('Email: (none)');
      expect(payload.html).toContain('Email: (none)');
   });
});
