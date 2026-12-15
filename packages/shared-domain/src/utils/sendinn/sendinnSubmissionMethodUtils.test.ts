import { describe, expect, it } from 'vitest';
import { SubsequentSubmissionMethod } from '../../models';
import { sendinnSubmissionMethodUtils } from './sendinnSubmissionMethodUtils';

describe('sendinnSubmissionMethodUtils', () => {
  describe('resolveMethodOutcome', () => {
    it('starts digitalnologin directly when requested via sub or as the sole available method', () => {
      expect(
        sendinnSubmissionMethodUtils.resolveMethodOutcome(['digitalnologin'], ['digitalnologin', 'paper']),
      ).toEqual({
        action: 'start',
        method: 'digitalnologin',
      });
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], ['digitalnologin'])).toEqual({
        action: 'start',
        method: 'digitalnologin',
      });
    });

    it.each<[string[], SubsequentSubmissionMethod[]]>([
      [[''], ['digital', 'paper']],
      [['PAPER'], ['paper']],
      [
        ['paper', 'digital'],
        ['digital', 'paper'],
      ],
    ])('returns unavailable for malformed sub=%j', (subParams, available) => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome(subParams, available)).toEqual({
        action: 'unavailable',
      });
    });
  });
});
