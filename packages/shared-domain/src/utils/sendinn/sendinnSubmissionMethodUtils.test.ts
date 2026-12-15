import { describe, expect, it } from 'vitest';
import { SubsequentSubmissionMethod } from '../../models';
import { sendinnSubmissionMethodUtils } from './sendinnSubmissionMethodUtils';

describe('sendinnSubmissionMethodUtils', () => {
  describe('getRequestedMethod', () => {
    it('returns the method requested via sub when it is available', () => {
      expect(sendinnSubmissionMethodUtils.getRequestedMethod(['digitalnologin'], ['digitalnologin', 'paper'])).toBe(
        'digitalnologin',
      );
    });

    it.each<[string[], SubsequentSubmissionMethod[]]>([
      [[''], ['digital', 'paper']],
      [['PAPER'], ['paper']],
      [
        ['paper', 'digital'],
        ['digital', 'paper'],
      ],
    ])('returns undefined for malformed sub=%j', (subParams, available) => {
      expect(sendinnSubmissionMethodUtils.getRequestedMethod(subParams, available)).toBeUndefined();
    });
  });
});
