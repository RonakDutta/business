import { useCallback, useEffect, useState } from "react";
import { commentsApi } from "../api";

export const MAX_COMMENT_LENGTH = 600;

// The comments under a past meetup. `eventId` is the database id.
export function useComments(eventId) {
  const [comments, setComments] = useState([]);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    try {
      setComments(await commentsApi.getComments(eventId));
    } catch (error) {
      console.error("Could not load comments:", error.message);
    }
    setReady(true);
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(text) {
    try {
      await commentsApi.addComment(eventId, text.trim());
      await load();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  async function remove(commentId) {
    try {
      await commentsApi.deleteComment(commentId);
      await load();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  return { comments, ready, add, remove };
}
