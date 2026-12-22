import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar.jsx";
import { BusyButton, ErrorNote } from "./ui.jsx";
import { TrashIcon } from "./icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useComments, MAX_COMMENT_LENGTH } from "../hooks/useComments.js";
import { timeAgo } from "../lib/format.js";

/** What members say about a meetup that has already happened. */
export default function EventComments({ event }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const { comments, ready, add, remove } = useComments(event.serverId);

  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setPosting(true);
    const result = await add(body);
    setPosting(false);

    if (!result.ok) return setError(result.error);
    setBody("");
    setError("");
  }

  async function removeComment(commentId) {
    const result = await remove(commentId);
    if (result.ok) toast("Comment deleted");
    else toast(result.error, "error");
  }

  const left = MAX_COMMENT_LENGTH - body.length;

  return (
    <div>
      {user ? (
        <form onSubmit={submit} className="mb-8 flex gap-3">
          <Avatar person={user} size={46} />
          <div className="min-w-0 flex-1">
            <textarea
              rows={3}
              aria-label="Your comment"
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setError("");
              }}
              maxLength={MAX_COMMENT_LENGTH}
              placeholder="How was it? What stuck with you?"
              className="clay-field resize-y leading-relaxed"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[13.5px] text-muted">{left < 100 && `${left} characters left`}</span>
              <BusyButton type="submit" busy={posting} disabled={!body.trim()} className="btn-primary">
                Post
              </BusyButton>
            </div>
            <ErrorNote className="mt-3">{error}</ErrorNote>
          </div>
        </form>
      ) : (
        <div className="clay-inset mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[16px] bg-[#f1f5fd] px-6 py-5">
          <p className="text-[16px] font-semibold">Were you there? Say how it went.</p>
          <Link
            to={`/login?next=${encodeURIComponent(`/events/${event.id}`)}`}
            className="btn btn-sm btn-primary"
          >
            Sign in
          </Link>
        </div>
      )}

      {ready && comments.length === 0 && (
        <p className="text-[16px] text-muted">No comments on this one yet.</p>
      )}

      <ul className="flex flex-col gap-6">
        {comments.map((comment) => {
          const mine = user?.id === comment.author.id;
          return (
            <li key={comment.id} className="flex gap-3">
              <Avatar person={comment.author} size={46} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5">
                  <span className="font-display text-[16px] font-extrabold">
                    {comment.author.name}
                    {mine && " (you)"}
                  </span>
                  <span className="text-[13.5px] text-subtle">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-[16px] leading-[1.7] text-muted">
                  {comment.body}
                </p>
              </div>
              {(mine || isAdmin) && (
                <button
                  type="button"
                  onClick={() => removeComment(comment.id)}
                  aria-label={`Delete ${mine ? "your" : `${comment.author.name}'s`} comment`}
                  className="btn btn-white h-10 w-10 shrink-0 p-0 text-[#b3234b]"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
