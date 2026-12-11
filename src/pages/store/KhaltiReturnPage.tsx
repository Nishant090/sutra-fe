import { useSearchParams } from "react-router";

import {
  startKhaltiPayment,
  verifyKhaltiPayment,
} from "../../features/orders/api/order.api";
import PaymentReturn from "../../features/orders/components/PaymentReturn";

// Khalti sends the customer here: /payment/khalti/return?pidx=...&status=...
export default function KhaltiReturnPage() {
  const [searchParams] = useSearchParams();

  return (
    <PaymentReturn
      reference={searchParams.get("pidx")}
      verify={verifyKhaltiPayment}
      restart={startKhaltiPayment}
      retryLabel="Try again with Khalti"
    />
  );
}
