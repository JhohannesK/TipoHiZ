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

function resendSubject(): string {
   const payload = JSON.parse(
      String(vi.mocked(fetch).mock.calls[0]?.[1]?.body)
   ) as { subject: string };
   return payload.subject;
}

describe('POST /api/feedback leftover subject headers', () => {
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

   it('should strip CR/LF from the Resend subject so a message cannot inject headers', async () => {
      const response = await POST(
         post(
            validBody({
               message: 'Caret jumps\r\nBcc: attacker@evil.example',
            })
         )
      );

      expect(response.status).toBe(200);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(resendSubject()).toBe(
         'TipoHiZ feedback: Caret jumps Bcc: attacker@evil.example'
      );
      expect(resendSubject()).not.toMatch(/[\r\n]/);
   });

   it('should cap the subject preview at 60 characters of the message', async () => {
      const response = await POST(post(validBody({ message: 'a'.repeat(80) })));

      expect(response.status).toBe(200);
      expect(resendSubject()).toBe(`TipoHiZ feedback: ${'a'.repeat(60)}`);
      expect(resendSubject().length).toBe('TipoHiZ feedback: '.length + 60);
   });
});
