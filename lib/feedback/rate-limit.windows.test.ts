import { afterEach, describe, expect, it, vi } from 'vitest';
import {
   enforceFeedbackRate,
   feedbackRateDecision,
   resetFeedbackRateIndexForTests,
} from './rate-limit';

const { createIndex, insertOne, toArray } = vi.hoisted(() => ({
   createIndex: vi.fn(),
   insertOne: vi.fn(),
   toArray: vi.fn(),
}));

vi.mock('@/lib/stats/repository', () => ({
   sharedMongoDatabase: () => ({
      collection: () => ({
         createIndex,
         insertOne,
         find: () => ({
            project: () => ({ toArray }),
         }),
      }),
   }),
}));

describe('feedbackRateDecision windows', () => {
   const now = new Date('2026-11-21T12:00:00.000Z');

   function ago(ms: number): Date {
      return new Date(now.getTime() - ms);
   }

   const tenMinutes = 10 * 60 * 1000;
   const day = 24 * 60 * 60 * 1000;

   it('should ignore stamps older than 24 hours so they cannot trip the daily cap', () => {
      const stamps = Array.from({ length: 20 }, () => ago(day + 1));

      expect(feedbackRateDecision(stamps, now)).toBe('ok');
   });

   it('should count a stamp at the 24-hour boundary toward the daily cap', () => {
      const stamps = Array.from({ length: 20 }, () => ago(day));

      expect(feedbackRateDecision(stamps, now)).toBe('limited');
   });

   it('should allow the twentieth submission inside a day', () => {
      const stamps = Array.from({ length: 19 }, () => ago(30 * 60 * 1000));

      expect(feedbackRateDecision(stamps, now)).toBe('ok');
   });

   it('should count a stamp at the 10-minute boundary toward the burst cap', () => {
      expect(
         feedbackRateDecision(
            [ago(tenMinutes), ago(1), ago(2 * 60 * 1000)],
            now
         )
      ).toBe('limited');
   });

   it('should treat a stamp one millisecond older than 10 minutes as outside the burst window', () => {
      expect(
         feedbackRateDecision(
            [ago(tenMinutes + 1), ago(1), ago(2 * 60 * 1000)],
            now
         )
      ).toBe('ok');
   });
});

describe('enforceFeedbackRate limited insert', () => {
   const now = new Date('2026-11-21T12:00:00.000Z');

   function minutesAgo(minutes: number): Date {
      return new Date(now.getTime() - minutes * 60 * 1000);
   }

   afterEach(() => {
      vi.clearAllMocks();
      resetFeedbackRateIndexForTests();
   });

   it('should not insert a new stamp when the burst window is already full', async () => {
      resetFeedbackRateIndexForTests();
      createIndex.mockResolvedValue('createdAt_1');
      toArray.mockResolvedValue(
         [1, 2, 3].map((minutes) => ({ createdAt: minutesAgo(minutes) }))
      );
      insertOne.mockResolvedValue({ acknowledged: true });
      const request = new Request('http://localhost/api/feedback', {
         headers: { 'x-real-ip': '203.0.113.8' },
      });

      await expect(enforceFeedbackRate(request, now)).resolves.toBe('limited');

      expect(insertOne).not.toHaveBeenCalled();
   });

   it('should not insert a new stamp when the daily window is already full', async () => {
      resetFeedbackRateIndexForTests();
      createIndex.mockResolvedValue('createdAt_1');
      toArray.mockResolvedValue(
         Array.from({ length: 20 }, () => ({
            createdAt: minutesAgo(30),
         }))
      );
      insertOne.mockResolvedValue({ acknowledged: true });
      const request = new Request('http://localhost/api/feedback', {
         headers: { 'x-real-ip': '203.0.113.8' },
      });

      await expect(enforceFeedbackRate(request, now)).resolves.toBe('limited');

      expect(insertOne).not.toHaveBeenCalled();
   });

   it('should insert when Mongo still returns stamps older than 24 hours', async () => {
      resetFeedbackRateIndexForTests();
      createIndex.mockResolvedValue('createdAt_1');
      toArray.mockResolvedValue(
         Array.from({ length: 20 }, () => ({
            createdAt: minutesAgo(24 * 60 + 1),
         }))
      );
      insertOne.mockResolvedValue({ acknowledged: true });
      const request = new Request('http://localhost/api/feedback', {
         headers: { 'x-real-ip': '203.0.113.8' },
      });

      await expect(enforceFeedbackRate(request, now)).resolves.toBe('ok');

      expect(insertOne).toHaveBeenCalledTimes(1);
   });
});
