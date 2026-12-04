import { defineMessages } from 'react-intl';

export default defineMessages({
  saveFailed: {
    id: 'ModalActionError.save.title',
    description: 'Title of the alert shown inside a modal when saving fails',
    defaultMessage: 'Your changes could not be saved.',
  },
  createFailed: {
    id: 'ModalActionError.create.title',
    description: 'Title of the alert shown inside a modal when creating fails',
    defaultMessage: 'This could not be created.',
  },
  deleteFailed: {
    id: 'ModalActionError.delete.title',
    description: 'Title of the alert shown inside a modal when deleting fails',
    defaultMessage: 'This could not be deleted.',
  },
});
