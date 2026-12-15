import { Component } from '../../models';
import { filterAttachmentsByCode, normalizeAttachmentCodeFilter } from './attachmentCodeFilter';

describe('normalizeAttachmentCodeFilter', () => {
  it.each<{ input?: string | readonly string[] | null; expected: string[] }>([
    { input: undefined, expected: [] },
    { input: ['', ' , ', '\t'], expected: [] },
    { input: [' N6, N1 ', ',', 'N2,, N6'], expected: ['N6', 'N1', 'N2', 'N6'] },
  ])('normalizes $input to $expected', ({ input, expected }) => {
    expect(normalizeAttachmentCodeFilter(input)).toEqual(expected);
  });
});

describe('filterAttachmentsByCode', () => {
  const createAttachment = (key: string, code?: string): Component => ({
    key,
    label: key,
    type: 'attachment',
    properties: { vedleggskode: code },
  });
  const attachments = [
    createAttachment('first', ' R4 '),
    createAttachment('second', 'K2'),
    createAttachment('duplicate', 'R4'),
    createAttachment('lowercase', 'r4'),
    createAttachment('uncoded'),
    createAttachment('emptyCode', '  '),
  ];

  it('returns all attachments when there is no active filter', () => {
    expect(filterAttachmentsByCode(attachments, [])).toBe(attachments);
  });

  it.each([
    { codes: ['R4'], expected: [attachments[0], attachments[2]] },
    { codes: ['K2', 'R4'], expected: attachments.slice(0, 3) },
  ])('matches trimmed codes case-sensitively in source order for $codes', ({ codes, expected }) => {
    expect(filterAttachmentsByCode(attachments, codes)).toEqual(expected);
  });
});
