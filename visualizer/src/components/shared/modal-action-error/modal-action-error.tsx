import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { Alert } from '@commercetools/nimbus';
import messages from './messages';

export type ModalAction = 'save' | 'create' | 'delete';

const titles = {
  save: messages.saveFailed,
  create: messages.createFailed,
  delete: messages.deleteFailed,
} as const;

type ActionError = { action: ModalAction; messages: string[] };

/**
 * Errors of an operation started from inside a Nimbus `ModalPage`.
 *
 * The app shell renders `DOMAINS.PAGE` notifications in the page layout,
 * *behind* the modal overlay, so they'd be invisible. Pass
 * `errorSink(action)` to `graphQLErrorHandler` instead of `showNotification`
 * and render `alert` at the top of `ModalPage.Content`.
 */
export const useModalActionError = (): {
  alert: ReactNode;
  clear: () => void;
  errorSink: (action: ModalAction) => (notification: { text: string }) => void;
} => {
  const intl = useIntl();
  const [error, setError] = useState<ActionError>();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) {
      ref.current?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [error]);

  const clear = useCallback(() => setError(undefined), []);
  const errorSink = useCallback(
    (action: ModalAction) =>
      ({ text }: { text: string }) =>
        setError((previous) => ({
          action,
          messages: [
            ...(previous?.action === action ? previous.messages : []),
            text,
          ],
        })),
    []
  );

  const alert = error ? (
    <Alert.Root ref={ref} colorPalette="critical" marginBottom="400">
      <Alert.Title>{intl.formatMessage(titles[error.action])}</Alert.Title>
      <Alert.Description whiteSpace="pre-line">
        {error.messages.join('\n')}
      </Alert.Description>
      <Alert.DismissButton onPress={clear} />
    </Alert.Root>
  ) : null;

  return { alert, clear, errorSink };
};
