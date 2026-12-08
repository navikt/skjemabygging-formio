import { expect, test, type Locator, type Page } from '@test';
import { attachmentUploadSection, nextStep, saveAndContinue, visitForm } from '../../helpers/form';

type UmamiEvent = {
  name: string;
  data: {
    skjemaId?: string;
    submissionMethod?: string;
  };
};

const TINY_JPEG = {
  name: 'id-billy-bruker.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64',
  ),
};

const textFile = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(`File content for ${name}`),
});

const uploadNoLoginFile = async (
  page: Page,
  button: Locator,
  file: { name: string; mimeType: string; buffer: Buffer },
) => {
  const upload = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/'),
  );
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await fileChooser.setFiles(file);
  expect((await upload).status()).toBe(201);
};

test.describe('Umami', () => {
  const interceptUmami = async (page: Page, status = 200) => {
    const events: UmamiEvent[] = [];
    await page.route('**/umami', (route) => {
      if (route.request().method() === 'POST') {
        events.push(route.request().postDataJSON() as UmamiEvent);
        return route.fulfill({ status, contentType: 'application/json', body: '{}' });
      }
      return route.continue();
    });
    return events;
  };

  test.describe('Submission method "digitalnologin"', () => {
    const fillAndSubmitNologin = async (page: Page, events: UmamiEvent[]) => {
      await visitForm(page, '/fyllut/umaminologin/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();
      await uploadNoLoginFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), TINY_JPEG);
      await expect.poll(() => events.length).toBe(1);
      await nextStep(page);

      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { name: /Dine opplysninger/ })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
      await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
        .getByRole('radio', { name: 'Ja' })
        .check();
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Annet' })
        .check();
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: /Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();

      await page
        .getByRole('radiogroup', { name: 'Bekreftelse på utdanning' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadNoLoginFile(
        page,
        attachmentUploadSection(page, 'Bekreftelse på utdanning').getByRole('button', {
          name: 'Velg fil',
          exact: true,
        }),
        textFile('another-small-file.txt'),
      );
      await expect.poll(() => events.length).toBe(2);

      const otherSection = attachmentUploadSection(page, 'Annen dokumentasjon');
      await otherSection.getByRole('radio', { name: 'Jeg laster opp dette nå' }).check();
      await otherSection.getByLabel('Gi vedlegget et beskrivende navn').fill('Vitnemål');
      await uploadNoLoginFile(
        page,
        otherSection.getByRole('button', { name: 'Velg fil', exact: true }),
        textFile('small-file.txt'),
      );
      await expect.poll(() => events.length).toBe(3);

      await otherSection.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await otherSection.getByLabel('Gi vedlegget et beskrivende navn').fill('Egenerklæring');
      await uploadNoLoginFile(
        page,
        otherSection.getByRole('button', { name: 'Velg fil', exact: true }).last(),
        textFile('small-file.txt'),
      );
      await expect.poll(() => events.length).toBe(4);

      await nextStep(page);
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      await expect.poll(() => events.length).toBe(5);
      await expect(page.getByRole('button', { name: 'Vis alle steg' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Skjul alle steg' })).toHaveCount(0);

      const downloadLink = page.getByRole('link', { name: 'Last ned kopi' });
      await expect(downloadLink).toHaveAttribute('href', /^blob:/);
      const [popup] = await Promise.all([page.waitForEvent('popup'), downloadLink.click()]);
      await popup.close();
      await expect.poll(() => events.length).toBe(6);
    };

    test('logs umami events', async ({ page }) => {
      const events = await interceptUmami(page, 200);
      await fillAndSubmitNologin(page, events);
      expect(events.map((event) => event.name)).toEqual([
        'last opp',
        'last opp',
        'last opp',
        'last opp',
        'skjema fullført',
        'last ned',
      ]);
      expect(events[5].data.submissionMethod).toBe('digitalnologin');
    });

    test('ignores umami event logging failures', async ({ page }) => {
      const events = await interceptUmami(page, 500);
      await fillAndSubmitNologin(page, events);
      expect(events.map((event) => event.name)).toEqual([
        'last opp',
        'last opp',
        'last opp',
        'last opp',
        'skjema fullført',
        'last ned',
      ]);
      expect(events[5].data.submissionMethod).toBe('digitalnologin');
    });

    test('logs umami events when session expires and user restarts', async ({ page }) => {
      const events = await interceptUmami(page, 200);
      await page.clock.install();
      await visitForm(page, '/fyllut/umaminologin/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();
      await uploadNoLoginFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), TINY_JPEG);
      await expect.poll(() => events.length).toBe(1);
      await nextStep(page);

      await page.clock.fastForward(3_660_000);
      await expect.poll(() => events.length).toBe(2);
      await expect(page.getByRole('heading', { name: 'Du må starte utfyllingen på nytt' })).toBeVisible();

      await page.getByRole('link', { name: 'Start på nytt' }).click();
      await expect.poll(() => events.length).toBe(3);

      expect(events.map((event) => event.name)).toEqual(['last opp', 'sesjon utløpt', 'skjema restartet']);
      expect(events[1].data).toMatchObject({ skjemaId: 'TST 19-81.07', submissionMethod: 'digitalnologin' });
      expect(events[2].data).toMatchObject({ skjemaId: 'TST 19-81.07', submissionMethod: 'digitalnologin' });
    });
  });

  test('logs umami events for digital submission', async ({ page }) => {
    const events = await interceptUmami(page, 200);
    await visitForm(page, '/fyllut/umaminologin?sub=digital');

    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await saveAndContinue(page);
    await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();

    await saveAndContinue(page);
    await expect(page.getByRole('heading', { name: /Dine opplysninger/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Fornavn' })).toHaveValue('Ola');

    await saveAndContinue(page);
    await expect(page.getByRole('heading', { name: /Utdanning/ })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
      .getByRole('radio', { name: 'Videregående' })
      .check();
    await saveAndContinue(page);

    await expect(page.getByRole('heading', { name: /Vedlegg/ })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Vedlegg med masse greier/ })
      .getByRole('radio', { name: 'Jeg laster opp dette senere' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();
    await saveAndContinue(page);

    await expect(page.getByRole('heading', { name: /Oppsummering/ })).toBeVisible();
    await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();

    await expect.poll(() => events.length).toBe(1);
    expect(events[0].name).toBe('skjema fullført');
  });

  test('logs umami events for paper submission', async ({ page }) => {
    const events = await interceptUmami(page, 200);
    await visitForm(page, '/fyllut/umaminologin?sub=paper');

    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await nextStep(page);
    await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();

    await nextStep(page);
    await expect(page.getByRole('heading', { name: /Dine opplysninger/ })).toBeVisible();
    await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
    await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
    await page
      .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
      .getByRole('radio', { name: 'Ja' })
      .check();
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: /Utdanning/ })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
      .getByRole('radio', { name: 'Videregående' })
      .check();
    await nextStep(page);

    await expect(page.getByRole('heading', { name: /Vedlegg/ })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Vedlegg med masse greier/ })
      .getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })
      .check();
    await page.getByLabel('Tilleggsinfo').fill('Ekstra opplysninger');
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();
    await nextStep(page);

    await expect(page.getByRole('heading', { name: /Oppsummering/ })).toBeVisible();
    await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
    await page.getByRole('button', { name: /Last ned skjema|Download form/ }).click();

    await expect.poll(() => events.length).toBe(1);
    expect(events[0].name).toBe('last ned');
    expect(events[0].data.submissionMethod).toBe('paper');
  });

  test('logs umami events for ingen submission', async ({ page }) => {
    const events = await interceptUmami(page, 200);
    await visitForm(page, '/fyllut/umaminone');

    await nextStep(page);
    await page.getByLabel('Tekstfelt').fill('Test');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: /Vedlegg/ })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Nav skjema test/ })
      .getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();
    await nextStep(page);

    await expect(page.getByRole('heading', { name: /Oppsummering/ })).toBeVisible();
    await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
    await page.getByRole('button', { name: /Last ned skjema|Download form/ }).click();

    await expect.poll(() => events.length).toBe(1);
    expect(events[0].name).toBe('last ned');
    expect(events[0].data.submissionMethod).toBeUndefined();
  });
});
