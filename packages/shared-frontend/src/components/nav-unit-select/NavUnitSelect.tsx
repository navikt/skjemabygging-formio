import { Enhet, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode } from 'react';
import Select from '../select/Select';
import { SelectType } from '../select/selectUtils';
import { BaseFieldProps } from '../types';

interface Props extends BaseFieldProps {
  units: Pick<Enhet, 'enhetNr' | 'navn'>[];
  value?: string;
  onChange?: (value: string) => void;
  error?: ReactNode;
  selectType?: SelectType;
  loading?: boolean;
}

const NavUnitSelect = ({
  statePath,
  units,
  label = TEXTS.statiske.navUnit.choose,
  required = true,
  readOnly,
  readMore,
  description,
  value,
  onChange,
  error,
  fieldSize,
  marginBottom,
  selectType,
  loading,
}: Props) => (
  <Select
    statePath={statePath}
    label={label}
    required={required}
    readOnly={readOnly}
    readMore={readMore}
    description={description}
    values={units.map(({ enhetNr, navn }) => ({ value: enhetNr, label: navn }))}
    selectText={TEXTS.statiske.navUnit.selectDefault}
    value={value}
    onChange={onChange}
    error={error}
    fieldSize={fieldSize}
    marginBottom={marginBottom}
    selectType={selectType}
    loading={loading}
  />
);

export default NavUnitSelect;
export type { Props as NavUnitSelectProps };
