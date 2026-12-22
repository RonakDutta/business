import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { contactApi, subscribersApi } from "../../api";
import { AdminHeader, Loaded, Panel, Tabs } from "../../components/admin.jsx";
import Avatar from "../../components/Avatar.jsx";
import { EnvelopeArt } from "../../components/ClayArt.jsx";
import { EmptyState, Pill } from "../../components/ui.jsx";
import { CheckIcon, MailIcon, UndoIcon } from "../../components/icons.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { downloadCsv } from "../../lib/csv.js";
import { shortDate, timeAgo } from "../../lib/format.js";

export default function Messages() {
  const messages = useLoad(contactApi.getMessages);
  const subscribers = useLoad(subscribersApi.getSubscribers);
  const { reloadOverview } = useOutletContext();
  const toast = useToast();
  const [show, setShow] = useState("open");
  usePageTitle("Messages");

  async function mark(message, handled) {
    try {
      await contactApi.setMessageHandled(message.id, handled);
      await Promise.all([messages.reload(), reloadOverview()]);
      toast(handled ? "Marked as answered" : "Moved back to open");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  const open = messages.data?.filter((message) => !message.handled) ?? [];
  const answered = messages.data?.filter((message) => message.handled) ?? [];
  const rows = show === "open" ? open : answered;

  return (
    <>
      <AdminHeader title="Messages">
        What people send from the contact page, and the mailing list.
      </AdminHeader>

      <div className="mb-6">
        <Tabs
          value={show}
          onChange={setShow}
          options={[
            { id: "open", label: "To answer", count: open.length },
            { id: "answered", label: "Answered", count: answered.length },
            { id: "list", label: "Mailing list", count: subscribers.data?.length },
          ]}
        />
      </div>

      {show === "list" ? (
        <Loaded state={subscribers}>
          {(people) =>
            people.length === 0 ? (
              <EmptyState art={EnvelopeArt} title="Nobody on the list yet">
                People join from the box at the bottom of every page.
              </EmptyState>
            ) : (
              <Panel
                title={`${people.length} ${people.length === 1 ? "person" : "people"}`}
                note="Download the list to use it in your mail tool."
                action={
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        "mailing-list.csv",
                        [
                          ["Email", (person) => person.email],
                          ["Joined", (person) => person.created_at.slice(0, 10)],
                        ],
                        people,
                      )
                    }
                    className="btn btn-sm btn-primary"
                  >
                    Download
                  </button>
                }
              >
                <ul className="divide-y-2 divide-line">
                  {people.map((person) => (
                    <li key={person.id || person.email} className="flex flex-wrap justify-between gap-x-4 py-3 text-[15.5px]">
                      <span className="break-all font-semibold">{person.email}</span>
                      <span className="text-muted">{shortDate(person.created_at.slice(0, 10))}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            )
          }
        </Loaded>
      ) : (
        <Loaded state={messages}>
          {() =>
            rows.length === 0 ? (
              <EmptyState art={EnvelopeArt} title={show === "open" ? "Nothing waiting" : "Nothing here yet"}>
                {show === "open"
                  ? "New messages from the contact page show up here."
                  : "Messages you've answered are kept here."}
              </EmptyState>
            ) : (
              <ul className="flex flex-col gap-5">
                {rows.map((message) => (
                  <li key={message.id} className="clay clay-white rounded-[20px] p-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar person={message} size={46} />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[17px] font-black">{message.name}</p>
                        <p className="break-all text-[14px] text-muted">
                          {message.email}, {timeAgo(message.created_at)}
                        </p>
                      </div>
                      {message.topic && <Pill>{message.topic}</Pill>}
                    </div>
                    <p className="mt-4 max-w-[72ch] whitespace-pre-wrap break-words text-[16.5px] leading-[1.7]">
                      {message.message}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <a
                        href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.topic || "Your message to Business 4.0"}`)}`}
                        className="btn btn-sm btn-primary"
                      >
                        <MailIcon className="h-4 w-4" />
                        Reply by email
                      </a>
                      <button
                        type="button"
                        onClick={() => mark(message, !message.handled)}
                        className="btn btn-sm btn-white"
                      >
                        {message.handled ? <UndoIcon className="h-4 w-4" /> : <CheckIcon className="h-4 w-4" />}
                        {message.handled ? "Move back" : "Mark as answered"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          }
        </Loaded>
      )}
    </>
  );
}
