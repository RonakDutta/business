import { Pill } from "./ui.jsx";

const LOOK = {
  pending: { tone: "amber", label: "Payment being checked" },
  verified: { tone: "green", label: "Paid" },
  rejected: { tone: "red", label: "Payment not accepted" },
};

/** Where someone's payment has got to. No payment means they pay at the door. */
export default function PaymentPill({ status, fee, past }) {
  if (LOOK[status]) return <Pill tone={LOOK[status].tone}>{LOOK[status].label}</Pill>;
  if (fee === 0) return <Pill tone="grey">Free</Pill>;
  return <Pill tone="grey">{past ? "No online payment" : "Pay at the door"}</Pill>;
}
