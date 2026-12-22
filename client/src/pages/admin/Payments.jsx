import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { paymentsApi } from "../../api";
import { AdminHeader, Loaded, Tabs } from "../../components/admin.jsx";
import { CoinArt } from "../../components/ClayArt.jsx";
import CoverImage from "../../components/CoverImage.jsx";
import Lightbox from "../../components/Lightbox.jsx";
import { EmptyState, Pill } from "../../components/ui.jsx";
import { CheckIcon, CloseIcon, UndoIcon } from "../../components/icons.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { priceLabel, shortDate, timeAgo } from "../../lib/format.js";

const TABS = [
  { id: "pending", label: "To check" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
];

const EMPTY = {
  pending: ["All checked", "New payment screenshots show up here when people reserve."],
  verified: ["None verified yet", "Payments you approve are kept here."],
  rejected: ["None rejected", "If a payment doesn't match your statement, reject it and the member is asked to send it again."],
};

export default function Payments() {
  const state = useLoad(() => paymentsApi.getPayments());
  const { reloadOverview } = useOutletContext();
  const toast = useToast();
  const [show, setShow] = useState("pending");
  const [open, setOpen] = useState(null);
  const [busyId, setBusyId] = useState(null);
  usePageTitle("Payments");

  async function mark(payment, status, message) {
    setBusyId(payment.id);
    try {
      await paymentsApi.setPaymentStatus(payment.id, status);
      await Promise.all([state.reload(), reloadOverview()]);
      toast(message);
    } catch (err) {
      toast(err.message, "error");
    }
    setBusyId(null);
  }

  return (
    <>
      <AdminHeader title="Payments">
        Match each screenshot's reference to your bank statement, then verify or
        reject it. The member sees the result on their page.
      </AdminHeader>

      <Loaded state={state}>
        {(payments) => {
          const rows = payments.filter((payment) => payment.status === show);
          return (
            <>
              <div className="mb-6">
                <Tabs
                  value={show}
                  onChange={setShow}
                  options={TABS.map((tab) => ({
                    ...tab,
                    count: payments.filter((payment) => payment.status === tab.id).length,
                  }))}
                />
              </div>

              {rows.length === 0 ? (
                <EmptyState art={CoinArt} title={EMPTY[show][0]}>
                  {EMPTY[show][1]}
                </EmptyState>
              ) : (
                <ul className="grid gap-5 md:grid-cols-2">
                  {rows.map((payment, index) => (
                    <li key={payment.id} className="clay clay-white flex gap-4 rounded-[20px] p-4 sm:gap-5">
                      <button
                        type="button"
                        onClick={() => setOpen(index)}
                        aria-label={`See the screenshot from ${payment.name}`}
                        className="w-[104px] shrink-0 overflow-hidden rounded-[14px] sm:w-[128px]"
                      >
                        <CoverImage src={payment.proof_url} label="No screenshot" className="h-full min-h-[170px] w-full" />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col py-1">
                        <p className="font-display text-[28px] font-black leading-none">{priceLabel(payment.amount)}</p>
                        <p className="mt-2 truncate font-display text-[16.5px] font-extrabold">{payment.name}</p>
                        <p className="truncate text-[14px] text-muted">{payment.email}</p>
                        <p className="mt-2 text-[14px] text-muted">
                          For {payment.event_date ? shortDate(payment.event_date) : "a deleted meetup"}, sent{" "}
                          {timeAgo(payment.created_at)}
                        </p>
                        {payment.payment_ref && (
                          <p className="mt-1 break-all text-[14px]">
                            Reference <b>{payment.payment_ref}</b>
                          </p>
                        )}

                        <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
                          {show === "pending" ? (
                            <>
                              <button
                                type="button"
                                disabled={busyId === payment.id}
                                onClick={() => mark(payment, "verified", "Payment verified")}
                                className="btn btn-sm btn-primary"
                              >
                                <CheckIcon className="h-4 w-4" />
                                Verify
                              </button>
                              <button
                                type="button"
                                disabled={busyId === payment.id}
                                onClick={() => mark(payment, "rejected", "Payment rejected")}
                                className="btn btn-sm btn-white text-[#b3234b]"
                              >
                                <CloseIcon className="h-4 w-4" />
                                Reject
                              </button>
                            </>
                          ) : (
                            <>
                              <Pill tone={show === "verified" ? "green" : "red"}>
                                {show === "verified" ? "Verified" : "Rejected"}
                              </Pill>
                              <button
                                type="button"
                                disabled={busyId === payment.id}
                                onClick={() => mark(payment, "pending", "Moved back to check")}
                                className="btn btn-sm btn-white"
                              >
                                <UndoIcon className="h-4 w-4" />
                                Undo
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <Lightbox
                photos={rows.map((payment) => ({ src: payment.proof_url, alt: `Payment from ${payment.name}` }))}
                index={rows[open] ? open : null}
                onClose={() => setOpen(null)}
                onPrev={() => setOpen((index) => (index - 1 + rows.length) % rows.length)}
                onNext={() => setOpen((index) => (index + 1) % rows.length)}
              />
            </>
          );
        }}
      </Loaded>
    </>
  );
}
