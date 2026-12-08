import { Form } from '../../models';
import { attachmentUtils, normalizeAttachmentCodeFilter } from '../attachment';
import { flattenComponents } from '../form';
import { convertToSendinnPaperForm } from './sendinnPaperForm';

const createSource = (): Form => ({
  id: 123,
  revision: 7,
  publicationId: 'published-version',
  status: 'published',
  publishedLanguages: ['nb', 'nn', 'en'],
  skjemanummer: 'NAV TEST',
  path: 'navtest',
  title: 'Source title',
  firstPanelSlug: 'applicationQuestions',
  introPage: {
    enabled: true,
    introduction: 'Application introduction',
    sections: { prerequisites: {} },
    selfDeclaration: 'Application declaration',
  },
  properties: {
    skjemanummer: 'NAV TEST',
    tema: 'TES',
    submissionTypes: ['DIGITAL'],
    subsequentSubmissionTypes: ['PAPER', 'DIGITAL'],
    ettersendelsesfrist: '14',
    mottaksadresseId: 'postal-address',
    navUnitDescription: 'Source routing description',
    enhetstyper: ['LOKAL', 'ALS'],
    publishedLanguages: ['nb', 'nn', 'en'],
  },
  components: [
    { type: 'sender', key: 'sender', label: 'Application sender' },
    {
      type: 'panel',
      key: 'applicationQuestions',
      label: 'Application questions',
      components: [
        { type: 'textfield', key: 'unrelatedQuestion', label: 'Application question', input: true },
        {
          type: 'attachment',
          key: 'secondAlphabetically',
          label: 'Z document',
          id: 'legacy-document-id',
          navId: 'document-z',
          description: 'Authored description',
          properties: { vedleggskode: ' N2 ', vedleggstittel: 'Archive title', vedleggskjema: 'NAV A' },
          attachmentType: 'default',
          validate: { required: true, custom: 'Source application validation' },
          conditional: { when: 'unrelatedQuestion', eq: 'yes', show: true },
          customConditional: 'Source application condition',
          calculateValue: 'Source application calculation',
          defaultValue: 'leggerVedNaa',
          prefillValue: 'leggerVedNaa',
          hidden: true,
          readOnly: true,
          values: [{ value: 'ettersender', label: 'Source option' }],
        },
        {
          type: 'container',
          key: 'sourceContainer',
          label: 'Application group',
          components: [
            {
              type: 'attachment',
              key: 'otherDocumentation',
              id: 'other-document-id',
              label: 'Other documentation',
              attachmentType: 'other',
              properties: { vedleggskode: 'N6', vedleggstittel: 'Other' },
              additionalDescriptionLabel: 'Authored help title',
              additionalDescriptionText: 'Authored help',
            },
            { type: 'attachment', key: 'uncoded', label: 'Document without a code' },
          ],
        },
      ],
    },
  ],
});

const convert = (source = createSource(), filter?: string | readonly string[]) =>
  convertToSendinnPaperForm(source, { attachmentFilter: normalizeAttachmentCodeFilter(filter) });

const getAttachments = (form: Form) => flattenComponents(form.components).filter(({ type }) => type === 'attachment');

describe('convertToSendinnPaperForm', () => {
  it('preserves form identity, publication and routing metadata without reusing the application flow', () => {
    const source = createSource();
    const result = convert(source);
    expect(result).toMatchObject({
      id: source.id,
      revision: source.revision,
      publicationId: source.publicationId,
      status: source.status,
      skjemanummer: source.skjemanummer,
      path: source.path,
      title: source.title,
      publishedLanguages: source.publishedLanguages,
      properties: { ...source.properties, submissionTypes: ['PAPER'] },
      firstPanelSlug: 'innsender',
    });
    expect(result.introPage).toBeUndefined();
    expect(result.components.map(({ key }) => key)).toEqual(['innsender', 'vedlegg']);
    expect(flattenComponents(result.components).map(({ key }) => key)).not.toContain('unrelatedQuestion');
    expect(flattenComponents(result.components).some(({ type }) => type === 'sender' || type === 'orgNr')).toBe(false);
  });

  it('preserves attachment identity, translation keys and authored order while removing application behavior', () => {
    const source = createSource();
    const attachments = getAttachments(convert(source));
    const originals = getAttachments(source);
    expect(attachments.map(({ key }) => key)).toEqual(originals.map(({ key }) => key));
    attachments.forEach((attachment, index) => {
      const original = originals[index];
      expect(attachment).toMatchObject({
        label: original.label,
        id: original.id,
        navId: original.navId,
        description: original.description,
        properties: original.properties,
        attachmentType: original.attachmentType,
        additionalDescriptionLabel: original.additionalDescriptionLabel,
        additionalDescriptionText: original.additionalDescriptionText,
        attachmentValues: { leggerVedNaa: { enabled: true } },
        validate: { required: false },
      });
      [
        'conditional',
        'customConditional',
        'calculateValue',
        'defaultValue',
        'prefillValue',
        'hidden',
        'readOnly',
      ].forEach((property) => expect(attachment).not.toHaveProperty(property));
      expect(attachmentUtils.getImplicitValueKey(attachment.attachmentValues, 'paper')).toBeUndefined();
    });
    expect(attachments[1].attachmentType).toBe('other');
  });

  it.each<{ filter?: string | readonly string[]; keys: string[] }>([
    { filter: undefined, keys: ['secondAlphabetically', 'otherDocumentation', 'uncoded'] },
    { filter: 'N6', keys: ['otherDocumentation'] },
    { filter: 'unknown', keys: [] },
  ])('filters availability for $filter without reordering or selecting attachments', ({ filter, keys }) => {
    const form = convert(createSource(), filter);
    expect(getAttachments(form).map(({ key }) => key)).toEqual(keys);
    expect(attachmentUtils.resolveSubmissionAttachments(form, { data: {} })).toEqual([]);
    expect(form.components.find(({ key }) => key === 'vedlegg')).toBeDefined();
  });

  it('converts legacy other-documentation definitions with values instead of attachmentValues', () => {
    const source = createSource();
    const legacyAttachment = getAttachments(source)[1];
    delete legacyAttachment.attachmentType;
    legacyAttachment.otherDocumentation = true;
    legacyAttachment.values = [
      { value: 'leggerVedNaa', label: 'I am enclosing the document' },
      { value: 'ettersender', label: 'I will submit the document later' },
    ];

    const form = convert(source, 'N6');
    const submission = { data: { sendinnAttachment2: { otherDocumentation: 'leggerVedNaa' } } };

    expect(getAttachments(form)[0].attachmentValues).toEqual({ leggerVedNaa: { enabled: true } });
    expect(attachmentUtils.resolveSubmissionAttachments(form, submission)).toEqual([
      {
        attachmentId: 'other-document-id',
        navId: 'other-document-id',
        type: 'other',
        value: 'leggerVedNaa',
        files: [],
      },
    ]);
  });

  it('keeps duplicate source keys and user-type-name collisions in distinct stable attachment paths', () => {
    const source = createSource();
    const originals = getAttachments(source);
    originals[1].key = originals[0].key;
    originals[2].key = 'userType';
    const form = convert(source);
    const submission = {
      data: {
        userType: 'identified-person',
        sendinnAttachment1: { secondAlphabetically: 'leggerVedNaa' },
        sendinnAttachment2: { secondAlphabetically: 'leggerVedNaa' },
        sendinnAttachment3: { userType: 'leggerVedNaa' },
      },
    };
    expect(attachmentUtils.resolveSubmissionAttachments(form, submission).map(({ navId }) => navId)).toEqual([
      'document-z',
      'other-document-id',
      'userType',
    ]);
    const filtered = convert(source, 'N6');
    const attachmentGroup = filtered.components.find(({ key }) => key === 'vedlegg')?.components?.[0];
    expect(attachmentGroup).toMatchObject({
      type: 'fieldset',
      key: 'sendinnAttachments',
      validate: { minAnswered: 1 },
    });
    expect(attachmentGroup?.components?.map(({ key }) => key)).toEqual(['sendinnAttachment2']);
    expect(
      attachmentUtils.collectAttachmentsFromData(filtered.components, submission).map(({ navId }) => navId),
    ).toEqual(['other-document-id']);
  });

  it('does not mutate or share source metadata, and produces identical definitions on both server paths', () => {
    const source = createSource();
    const original = structuredClone(source);
    const loading = convert(source, ['N6, N2']);
    const generation = convert(structuredClone(source), ['N6', 'N2']);
    expect(loading).toEqual(generation);
    expect(source).toEqual(original);
    expect(loading.properties).not.toBe(source.properties);
    expect(loading.publishedLanguages).not.toBe(source.publishedLanguages);
    getAttachments(loading)[0].properties!.vedleggstittel = 'Changed outside the converter';
    expect(source).toEqual(original);
  });
});
