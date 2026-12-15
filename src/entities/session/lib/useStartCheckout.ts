import { useCreateCheckoutSessionMutation } from '../api/sessionApi';

/** "Оформити преміум": creates a Stripe Checkout session and sends the browser to the hosted payment page. */
export function useStartCheckout() {
  const [createSession, { isLoading, error, reset }] = useCreateCheckoutSessionMutation();

  /** Resolves `false` when the session could not be created (the error is exposed as `error`). */
  const start = async (): Promise<boolean> => {
    try {
      const { url } = await createSession().unwrap();
      window.location.assign(url);
      return true;
    } catch {
      return false;
    }
  };

  return { start, isStarting: isLoading, error, reset };
}
