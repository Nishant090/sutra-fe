import { useSearchParams } from "react-router";

import {
  startPaybridgePayment,
  verifyPaybridgePayment,
} from "../../features/orders/api/order.api";
import PaymentReturn from "../../features/orders/components/PaymentReturn";

// PayBridgeNP sends the customer here after eSewa, Khalti or Fonepay:
//   /payment/paybridge/return?session_id=...&status=...
export default function PaybridgeReturnPage() {
  const [searchParams] = useSearchParams();

  return (
    <PaymentReturn
      reference={searchParams.get("session_id")}
      verify={verifyPaybridgePayment}
      restart={startPaybridgePayment}
      retryLabel="Try paying again"
    />
  );
}
