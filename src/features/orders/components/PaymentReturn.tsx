import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

import Button from "../../../components/ui/Button";
import { PATHS } from "../../../routes/paths";
import { useCartStore } from "../../cart/store/cart.store";
import { getOrderError } from "../api/order.api";
import type { Order } from "../types/order.type";

// Shared look for every state of the page
function Message({
  icon,
  title,
  text,
  error,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  error?: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="mx-auto flex justify-center">{icon}</div>

      <h1 className="mt-4 text-2xl font-semibold text-text-primary">
        {title}
      </h1>

      <p className="mt-2 text-sm text-text-secondary">{text}</p>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {children}
      </div>
    </section>
  );
}

interface PaymentReturnProps {
  // What the payment page put in the address bar (Khalti: pidx,
  // PayBridgeNP: session_id). null if it is missing.
  reference: string | null;
  // Asks OUR backend, which asks the payment company directly.
  verify: (reference: string) => Promise<Order>;
  // Starts a fresh payment for the same order
  restart: (orderId: string) => Promise<{ paymentUrl: string | null }>;
  retryLabel: string;
}

// The customer lands here after paying (or cancelling) on a payment page.
// We do NOT trust "status" in the address bar, because anyone can type it.
export default function PaymentReturn({
  reference,
  verify,
  restart,
  retryLabel,
}: PaymentReturnProps) {
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(Boolean(reference));
  const [isRetrying, setIsRetrying] = useState(false);

  // Makes sure we only check once when the page opens
  const hasChecked = useRef(false);

  const checkPayment = useCallback(async () => {
    if (!reference) return;

    try {
      const result = await verify(reference);

      // Paid and accepted: go to the order page
      if (result.payment.status === "paid" && result.status !== "cancelled") {
        navigate(PATHS.order(result._id), {
          replace: true,
          state: { justPlaced: true },
        });

        // The backend emptied the cart, so refresh the header count
        void useCartStore.getState().fetchCart().catch(() => {});
        return;
      }

      setOrder(result);
    } catch (err: unknown) {
      setError(getOrderError(err));
    } finally {
      setIsChecking(false);
    }
  }, [reference, verify, navigate]);

  useEffect(() => {
    if (hasChecked.current) return;
    hasChecked.current = true;

    void checkPayment();
  }, [checkPayment]);

  function handleCheckAgain() {
    setError("");
    setIsChecking(true);
    void checkPayment();
  }

  async function handleRetry() {
    if (!order) return;

    setIsRetrying(true);
    setError("");

    try {
      const { paymentUrl } = await restart(order._id);

      if (paymentUrl) {
        window.location.assign(paymentUrl);
        return; // keep the button loading while the browser leaves
      }

      navigate(PATHS.order(order._id), { replace: true });
    } catch (err: unknown) {
      setError(getOrderError(err));
      setIsRetrying(false);
    }
  }

  // Nothing in the address bar to check
  if (!reference) {
    return (
      <Message
        icon={<XCircle size={44} className="text-danger" />}
        title="Missing payment information"
        text="We could not find a payment to check. If you paid, your order is in My Orders."
      >
        <Link to={PATHS.orders}>
          <Button>View my orders</Button>
        </Link>
      </Message>
    );
  }

  if (isChecking) {
    return (
      <Message
        icon={<Clock size={44} className="text-text-secondary" />}
        title="Confirming your payment..."
        text="Please wait while we confirm your payment. Don't close this page."
      />
    );
  }

  // We could not reach the payment company or the order
  if (!order) {
    return (
      <Message
        icon={<XCircle size={44} className="text-danger" />}
        title="We couldn't confirm your payment"
        text="If money left your account, don't worry: check again in a moment or look in My Orders."
        error={error}
      >
        <Button onClick={handleCheckAgain}>Check again</Button>

        <Link to={PATHS.orders}>
          <Button variant="secondary">My orders</Button>
        </Link>
      </Message>
    );
  }

  // Paid, but the item sold out while the customer was paying
  if (order.payment.status === "paid" && order.status === "cancelled") {
    return (
      <Message
        icon={<CheckCircle2 size={44} className="text-warning" />}
        title="Payment received, but your order was cancelled"
        text="An item sold out while you were paying. We will refund your payment."
      >
        <Link to={PATHS.order(order._id)}>
          <Button>View order</Button>
        </Link>
      </Message>
    );
  }

  // Cancelled by the customer or the link expired
  if (order.payment.status === "failed") {
    return (
      <Message
        icon={<XCircle size={44} className="text-danger" />}
        title="Payment was not completed"
        text="You were not charged. Your order is saved, so you can try paying again."
        error={error}
      >
        <Button loading={isRetrying} onClick={() => void handleRetry()}>
          {retryLabel}
        </Button>

        <Link to={PATHS.order(order._id)}>
          <Button variant="secondary">View order</Button>
        </Link>
      </Message>
    );
  }

  // The payment company says it is still in progress
  return (
    <Message
      icon={<Clock size={44} className="text-warning" />}
      title="Your payment is still being processed"
      text="This can take a moment. Check again shortly."
      error={error}
    >
      <Button onClick={handleCheckAgain}>Check again</Button>

      <Link to={PATHS.order(order._id)}>
        <Button variant="secondary">View order</Button>
      </Link>
    </Message>
  );
}
