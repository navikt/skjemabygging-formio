import { useFormDefinitionForm } from '../../context/form-definition/FormDefinitionContext';
import { ValidationScopeProvider } from '../../context/validation/ValidationScopeContext';
import PersonalIdUploadContent from '../../form-flow/personal-id/PersonalIdUploadContent';
import CancelAndDeleteButton from '../navigation/CancelAndDeleteButton';

const PersonalIdUploadPage = () => {
  const form = useFormDefinitionForm();

  return (
    <ValidationScopeProvider pageKey="personal-id">
      <PersonalIdUploadContent cancelButton={<CancelAndDeleteButton />} continuePathname={`/${form.path}`} />
    </ValidationScopeProvider>
  );
};

export default PersonalIdUploadPage;
