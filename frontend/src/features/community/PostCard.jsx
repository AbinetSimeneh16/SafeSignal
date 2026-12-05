import { useState } from "react";
import { Flag, Heart, MessageCircle, Send } from "lucide-react";
import { Alert } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { addComment, findPersonalInfo, listComments, REPORT_REASONS, reportContent, toggleSupport } from "./communityApi";

function timeAgo(iso, t) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return t("community.time.minutes", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("community.time.hours", { n: hours });
  return t("community.time.days", { n: Math.round(hours / 24) });
}

export default function PostCard({ post, nickname, blurSensitive, onReported }) {
  const { t } = useLanguage();
  const [revealed, setRevealed] = useState(!post.content_warning || !blurSensitive);
  const [support, setSupport] = useState({ count: post.support_count, mine: post.supported_by_me });
  const [comments, setComments] = useState(null);
  const [commentCount, setCommentCount] = useState(post.comment_count ?? 0);
  const [showComments, setShowComments] = useState(false);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState(null);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("HARASSMENT");

  async function handleSupport() {
    const result = await toggleSupport(post.id);
    setSupport({ count: result.support_count, mine: result.supported_by_me });
  }

  async function handleToggleComments() {
    const next = !showComments;
    setShowComments(next);
    if (next && comments === null) {
      const { comments: list } = await listComments(post.id);
      setComments(list);
    }
  }

  async function handleReply(event) {
    event.preventDefault();
    const text = reply.trim();
    if (!text) return;
    const personalInfo = findPersonalInfo(text);
    if (personalInfo) {
      setReplyError(t(personalInfo));
      return;
    }
    setReplyError(null);
    const { comment } = await addComment(post.id, { body: text, nickname });
    setReply("");
    if (comment.held) {
      setReplyError(t("community.moderation.heldReply"));
      return;
    }
    setComments((current) => [...(current || []), comment]);
    setCommentCount((count) => count + 1);
  }

  async function handleReport() {
    await reportContent("POST", post.id, reason);
    onReported(post.id);
  }

  return (
    <article className="card post-card">
      <header className="post-header">
        <span className="avatar" aria-hidden="true">{post.nickname.charAt(0)}</span>
        <div>
          <strong>{post.nickname}</strong>
          <span className="muted post-meta">
            {t(`community.topics.${post.topic}`)} · {timeAgo(post.created_at, t)}
          </span>
        </div>
      </header>

      {revealed ? (
        <p className="post-body">{post.body}</p>
      ) : (
        <div className="post-hidden">
          <p className="muted">{t("community.post.warning")}</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRevealed(true)}>
            {t("community.post.show")}
          </button>
        </div>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={support.mine ? "btn btn-ghost btn-sm supported" : "btn btn-ghost btn-sm"}
          onClick={handleSupport}
          aria-pressed={support.mine}
        >
          <Heart size={16} aria-hidden="true" />
          {t("community.post.support")} · {support.count}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={handleToggleComments} aria-expanded={showComments}>
          <MessageCircle size={16} aria-hidden="true" />
          {t("community.post.replies", { n: commentCount })}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReporting((open) => !open)} aria-expanded={reporting}>
          <Flag size={16} aria-hidden="true" />
          {t("community.post.report")}
        </button>
      </div>

      {reporting && (
        <div className="report-box">
          <label className="field-label" htmlFor={`reason-${post.id}`}>{t("community.post.reportWhy")}</label>
          <div className="row">
            <select id={`reason-${post.id}`} className="select select-inline" value={reason} onChange={(event) => setReason(event.target.value)}>
              {REPORT_REASONS.map((option) => (
                <option key={option} value={option}>{t(`community.reasons.${option}`)}</option>
              ))}
            </select>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleReport}>
              {t("community.post.reportSend")}
            </button>
          </div>
        </div>
      )}

      {showComments && (
        <div className="comments">
          {comments === null ? (
            <p className="muted">{t("common.loading")}</p>
          ) : (
            <ul className="comment-list">
              {comments.map((comment) => (
                <li key={comment.id}>
                  <strong>{comment.nickname}</strong>
                  <span className="muted post-meta"> · {timeAgo(comment.created_at, t)}</span>
                  <p>{comment.body}</p>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={handleReply} className="reply-form" noValidate>
            <label className="visually-hidden" htmlFor={`reply-${post.id}`}>{t("community.post.replyLabel")}</label>
            <input
              id={`reply-${post.id}`}
              className="input"
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder={t("community.post.replyPlaceholder")}
              maxLength={500}
            />
            <button type="submit" className="btn btn-primary btn-sm" aria-label={t("community.post.replySend")}>
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
          {replyError && <Alert variant="warning">{replyError}</Alert>}
        </div>
      )}
    </article>
  );
}
