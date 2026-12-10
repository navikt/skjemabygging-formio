import { describe, expect, it } from 'vitest';
import { SendinnSubmissionMethod } from '../../models';
import { sendinnSubmissionMethodUtils } from './sendinnSubmissionMethodUtils';

describe('sendinnSubmissionMethodUtils', () => {
  describe('hasPermittedSubsequentSubmission', () => {
    it.each([
      [['PAPER'], true],
      [['DIGITAL'], true],
      [['DIGITAL_NO_LOGIN'], true],
      [['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'], true],
      [['STATIC_PDF'], false],
      [[], false],
      ['PAPER', false],
      [undefined, false],
    ])('returns %s for %j', (types, expected) => {
      expect(sendinnSubmissionMethodUtils.hasPermittedSubsequentSubmission(types)).toBe(expected);
    });
  });

  describe('resolveAvailableMethods', () => {
    it('intersects paper and no-login with release control while keeping digital available', () => {
      expect(
        sendinnSubmissionMethodUtils.resolveAvailableMethods(['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'], ['paper']),
      ).toEqual(['digital', 'paper']);
      expect(
        sendinnSubmissionMethodUtils.resolveAvailableMethods(
          ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
          ['paper', 'digitalnologin'],
        ),
      ).toEqual(['digital', 'digitalnologin', 'paper']);
      expect(
        sendinnSubmissionMethodUtils.resolveAvailableMethods(['PAPER', 'DIGITAL_NO_LOGIN'], ['digitalnologin']),
      ).toEqual(['digitalnologin']);
    });

    it('returns an empty list when all permitted methods are switched off', () => {
      expect(sendinnSubmissionMethodUtils.resolveAvailableMethods(['DIGITAL_NO_LOGIN'], ['paper'])).toEqual([]);
      expect(sendinnSubmissionMethodUtils.resolveAvailableMethods(['PAPER'], [])).toEqual([]);
    });

    it('returns an empty list when subsequentSubmissionTypes is not an array', () => {
      expect(sendinnSubmissionMethodUtils.resolveAvailableMethods('PAPER', ['paper'])).toEqual([]);
    });
  });

  describe('resolveMethodOutcome', () => {
    it('starts paper or no-login directly when requested via sub and available', () => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome(['paper'], ['digital', 'paper'])).toEqual({
        action: 'start',
        method: 'paper',
      });
      expect(
        sendinnSubmissionMethodUtils.resolveMethodOutcome(['digitalnologin'], ['digitalnologin', 'paper']),
      ).toEqual({
        action: 'start',
        method: 'digitalnologin',
      });
    });

    it('redirects digital when requested via sub and available', () => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome(['digital'], ['digital', 'paper'])).toEqual({
        action: 'redirect',
        method: 'digital',
      });
    });

    it.each<[string[], SendinnSubmissionMethod[]]>([
      [['digitalnologin'], ['digital', 'paper']],
      [['paper'], ['digital']],
      [['digital'], ['paper']],
      [['unknown'], ['digital', 'paper']],
      [[''], ['digital', 'paper']],
      [['PAPER'], ['paper']],
      [
        ['paper', 'digital'],
        ['digital', 'paper'],
      ],
    ])('returns unavailable for sub=%j with available=%j', (subParams, available) => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome(subParams, available)).toEqual({
        action: 'unavailable',
      });
    });

    it('chooses when sub is absent and multiple methods are available', () => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], ['digital', 'paper'])).toEqual({
        action: 'choose',
        methods: ['digital', 'paper'],
      });
    });

    it('starts or redirects directly when sub is absent and only one method is available', () => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], ['paper'])).toEqual({
        action: 'start',
        method: 'paper',
      });
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], ['digitalnologin'])).toEqual({
        action: 'start',
        method: 'digitalnologin',
      });
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], ['digital'])).toEqual({
        action: 'redirect',
        method: 'digital',
      });
    });

    it('returns unavailable when sub is absent and no method is available', () => {
      expect(sendinnSubmissionMethodUtils.resolveMethodOutcome([], [])).toEqual({ action: 'unavailable' });
    });
  });

  describe('buildFyllutEttersendingUrl', () => {
    it('appends the form path and preserves the query string without duplicate slashes', () => {
      expect(
        sendinnSubmissionMethodUtils.buildFyllutEttersendingUrl(
          'https://fyllut-ettersending.intern.dev.nav.no/fyllut-ettersending/',
          'nav123456',
          '?sub=digital&filter=N1&lang=en',
        ),
      ).toBe(
        'https://fyllut-ettersending.intern.dev.nav.no/fyllut-ettersending/nav123456?sub=digital&filter=N1&lang=en',
      );
    });
  });
});
