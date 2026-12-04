import { FC, useCallback } from 'react';
import { PageNotFound } from '@commercetools-frontend/application-components';
import messages from './messages';
import { useIntl } from 'react-intl';
import { useApplicationContext } from '@commercetools-frontend/application-shell-connectors';
import { useParams } from 'react-router-dom';
import { useIsAuthorized } from '@commercetools-frontend/permissions';
import { PERMISSIONS } from '../../../constants';
import {
  Alert,
  Button,
  Flex,
  LoadingSpinner,
  ModalPage,
} from '@commercetools/nimbus';
import StatesForm, { TFormValues } from '../states-form/states-form';
import formMessages from '../states-form/messages';
import { DOMAINS } from '@commercetools-frontend/constants';
import { useShowNotification } from '@commercetools-frontend/actions-global';
import {
  useStateDeleter,
  useStateFetcher,
  useStateUpdater,
  graphQLErrorHandler,
  getErrorMessage,
  calculateStateUpdateActions,
} from '../../../hooks';
import {
  formValuesToStatePartial,
  stateToFormValues,
} from '../states-form/conversion';
import { FormikHelpers } from 'formik';
import { useModalActionError } from '../../shared/modal-action-error/modal-action-error';

type Props = {
  onClose: () => void;
};

const StatesEdit: FC<Props> = ({ onClose }) => {
  const intl = useIntl();
  const { projectLanguages } = useApplicationContext((context) => ({
    projectLanguages: context.project?.languages ?? [],
  }));
  const showNotification = useShowNotification();
  const { alert, clear, errorSink } = useModalActionError();
  const { id } = useParams<{ id: string }>();
  const stateUpdater = useStateUpdater();
  const stateDeleter = useStateDeleter();
  const canManage = useIsAuthorized({
    demandedPermissions: [PERMISSIONS.Manage],
  });

  const { state, error, loading } = useStateFetcher({
    id: id,
  });

  const handleSubmit = useCallback(
    async (
      formikValues: TFormValues,
      formikHelpers: FormikHelpers<TFormValues>
    ) => {
      const data = formValuesToStatePartial(formikValues);
      if (state && data) {
        const updateActions = calculateStateUpdateActions(state, data);
        if (updateActions.length > 0) {
          clear();
          await stateUpdater
            .execute({
              id: state.id,
              version: state.version,
              actions: updateActions,
            })
            .then(() => {
              showNotification({
                kind: 'success',
                domain: DOMAINS.SIDE,
                text: intl.formatMessage(messages.updateSuccess),
              });
            })
            .catch(graphQLErrorHandler(errorSink('save'), formikHelpers));
        }
      }
    },
    [state, clear, errorSink]
  );

  const handleDelete = async () => {
    clear();
    await stateDeleter
      .execute({
        id: state?.id,
        version: state?.version || 1,
      })
      .then(() => {
        showNotification({
          kind: 'success',
          domain: DOMAINS.SIDE,
          text: intl.formatMessage(messages.stateDeleted),
        });
        onClose();
      })
      .catch(graphQLErrorHandler(errorSink('delete')));
  };

  if (error) {
    return (
      <Alert.Root colorPalette="critical">
        <Alert.Title>{intl.formatMessage(messages.title)}</Alert.Title>
        <Alert.Description>{getErrorMessage(error)}</Alert.Description>
      </Alert.Root>
    );
  }
  if (loading) {
    return (
      <Flex justifyContent="center" padding="600">
        <LoadingSpinner aria-label={intl.formatMessage(messages.title)} />
      </Flex>
    );
  }
  if (!state) {
    return <PageNotFound />;
  }
  return (
    <StatesForm
      initialValues={stateToFormValues(projectLanguages, state)}
      onSubmit={handleSubmit}
      createNewMode={!(state?.builtIn && state?.builtIn === true)}
      isBuiltIn={Boolean(state?.builtIn)}
    >
      {(formProps) => (
        <ModalPage.Root isOpen onClose={onClose}>
          <ModalPage.TopBar
            previousPathLabel={intl.formatMessage(formMessages.cancelButton)}
            currentPathLabel={intl.formatMessage(messages.title)}
          />
          <ModalPage.Header>
            <ModalPage.Title>
              {intl.formatMessage(messages.title)}
            </ModalPage.Title>
          </ModalPage.Header>
          <ModalPage.Content>
            {alert}
            {formProps.formElements}
          </ModalPage.Content>
          <ModalPage.Footer>
            <Button slot="close" variant="outline" onPress={onClose}>
              {intl.formatMessage(formMessages.cancelButton)}
            </Button>
            <Button
              variant="outline"
              isDisabled={!formProps.isDirty}
              onPress={formProps.handleReset}
            >
              {intl.formatMessage(formMessages.revertButton)}
            </Button>
            <Button
              colorPalette="primary"
              variant="solid"
              isDisabled={
                formProps.isSubmitting || !formProps.isDirty || !canManage
              }
              onPress={() => formProps.submitForm()}
            >
              {intl.formatMessage(formMessages.submitButton)}
            </Button>
            <Button
              colorPalette="critical"
              variant="outline"
              isDisabled={!canManage || Boolean(state?.builtIn)}
              onPress={() => handleDelete()}
            >
              {intl.formatMessage(formMessages.deleteButton)}
            </Button>
          </ModalPage.Footer>
        </ModalPage.Root>
      )}
    </StatesForm>
  );
};

export default StatesEdit;
