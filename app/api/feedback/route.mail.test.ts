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

function resendPayload(): { html: string; text: string; reply_to?: string } {
   return JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body)) as {
      html: string;
      text: string;
      reply_to?: string;
   };
}

describe('POST /api/feedback leftover mail and env', () => {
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

   it('should escape context fields in HTML and keep them raw in text', async () => {
      const response = await POST(
         post(
            validBody({
               context: {
                  page: '/results?q=<img src=x onerror=alert(1)>',
                  theme: 'dark & "quoted"',
                  mode: 'words <50>',
                  userAgent: 'Mozilla/5.0; <Not)A;Brand',
               },
            })
         )
      );

      expect(response.status).toBe(200);
      const payload = resendPayload();
      expect(payload.html).toContain(
         'Page: /results?q=&lt;img src=x onerror=alert(1)&gt;'
      );
      expect(payload.html).not.toContain('<img src=x');
      expect(payload.html).toContain('Theme: dark &amp; &quot;quoted&quot;');
      expect(payload.html).toContain('Mode: words &lt;50&gt;');
      expect(payload.html).toContain('Browser: Mozilla/5.0; &lt;Not)A;Brand');
      expect(payload.text).toContain(
         'Page: /results?q=<img src=x onerror=alert(1)>'
      );
   });

   it('should escape the message before turning newlines into br', async () => {
      const response = await POST(
         post(
            validBody({
               message: '</p>\n<script>alert(1)</script> caret jumps',
            })
         )
      );

      expect(response.status).toBe(200);
      const payload = resendPayload();
      expect(payload.html).toContain(
         '&lt;/p&gt;<br>&lt;script&gt;alert(1)&lt;/script&gt; caret jumps'
      );
      expect(payload.html).not.toContain('<script>');
      expect(payload.html).not.toContain('</p><br>');
      expect(payload.text).toContain('</p>\n<script>alert(1)</script>');
   });

   it.each(['FEEDBACK_TO_EMAIL', 'FEEDBACK_FROM_EMAIL'] as const)(
      'should return 503 when %s is missing',
      async (missing) => {
         delete process.env[missing];

         const response = await POST(post(validBody()));

         expect(response.status).toBe(503);
         expect(await response.json()).toEqual({
            error: 'Feedback is unavailable right now.',
         });
         expect(fetch).not.toHaveBeenCalled();
      }
   );

   it.each(envKeys)('should return 503 when %s is blank', async (blank) => {
      process.env[blank] = '';

      const response = await POST(post(validBody()));

      expect(response.status).toBe(503);
      expect(fetch).not.toHaveBeenCalled();
   });

   it('should trim a padded email into reply_to', async () => {
      const response = await POST(
         post(validBody({ email: '  person@example.com  ' }))
      );

      expect(response.status).toBe(200);
      expect(resendPayload().reply_to).toBe('person@example.com');
   });

   it('should still send when the honeypot is a non-string', async () => {
      const response = await POST(post(validBody({ website: true })));

      expect(response.status).toBe(200);
      expect(fetch).toHaveBeenCalledTimes(1);
   });
});
