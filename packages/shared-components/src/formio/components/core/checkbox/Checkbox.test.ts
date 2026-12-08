import { NavFormType } from '@navikt/skjemadigitalisering-shared-domain';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderNavForm, setupNavFormio } from '../../../../../test/navform-render';

const form = {
  title: 'checkbox-test',
  type: 'form',
  display: 'wizard',
  components: [
    {
      title: 'Checkbox page',
      key: 'checkboxPage',
      type: 'panel',
      components: [
        {
          label: 'Normal checkbox',
          key: 'normalCheckbox',
          type: 'navCheckbox',
          input: true,
          validate: { required: false },
        },
      ],
    },
  ],
} as unknown as NavFormType;

describe('NavCheckbox', () => {
  beforeAll(setupNavFormio);

  it('should update checked value', async () => {
    await renderNavForm({
      form,
    });
    const normalCheckbox = screen.getByRole('checkbox', { name: 'Normal checkbox (valgfritt)' }) as HTMLInputElement;
    expect(normalCheckbox).toBeInTheDocument();
    expect(normalCheckbox.checked).toBe(false);

    await userEvent.click(normalCheckbox);
    expect(normalCheckbox.checked).toBe(true);

    await userEvent.click(normalCheckbox);
    expect(normalCheckbox.checked).toBe(false);
  });
});
