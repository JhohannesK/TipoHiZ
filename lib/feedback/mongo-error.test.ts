import { describe, expect, it } from 'vitest';
import { mongoErrorLabel } from './mongo-error';

describe('mongoErrorLabel', () => {
   it.each([undefined, null, 'boom', 1, true])(
      'should label a non-object %j without throwing',
      (error) => {
         expect(mongoErrorLabel(error)).toEqual({
            name: 'Error',
            code: undefined,
         });
      }
   );

   it('should keep a string name and code', () => {
      expect(
         mongoErrorLabel({ name: 'MongoServerError', code: 13297 })
      ).toEqual({
         name: 'MongoServerError',
         code: 13297,
      });
   });

   it('should ignore a non-string name so fail-open logging cannot throw', () => {
      expect(mongoErrorLabel({ name: 500, code: 'ECONNRESET' })).toEqual({
         name: 'Error',
         code: 'ECONNRESET',
      });
   });
});
