import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ShieldCheck, Users } from "lucide-react";
import { Alert, EmptyState, PageHeader, Spinner } from "../components/ui";
import {
  createPost,
  findPersonalInfo,
  generateNickname,
  getNickname,
  listPosts,
  looksHurtful,
  MAX_POST_LENGTH,
  setNickname,
  TOPICS,
} from "../features/community/communityApi";
import PostCard from "../features/community/PostCard";
import { useT } from "../i18n/LanguageContext";
import { useSettings } from "../services/settings";

const RULES = ["kind", "private", "noNames", "help"];

function NewPostForm({ nickname, onPosted }) {
  const t = useT();
  const [topic, setTopic] = useState("SUPPORT");
  const [body, setBody] = useState("");
  const [contentWarning, setContentWarning] = useState(false);
  const [errorKey, setErrorKey] = useState(null);
  const [posting, setPosting] = useState(false);
  const [hurtfulWarning, setHurtfulWarning] = useState(false);

  async function handleSubmit(event, postAnyway = false) {
    event?.preventDefault();
    const text = body.trim();
    if (text.length < 10) return setErrorKey("community.form.errorShort");
    const personalInfo = findPersonalInfo(text);
    if (personalInfo) return setErrorKey(personalInfo);
    setErrorKey(null);
    // Gentle prompt before posting something that may hurt someone (on-device check).
    if (!postAnyway && looksHurtful(text)) return setHurtfulWarning(true);
    setHurtfulWarning(false);
    setPosting(true);
    try {
      const { post } = await createPost({ topic, body: text, content_warning: contentWarning, nickname });
      setBody("");
      setContentWarning(false);
      onPosted(topic, Boolean(post?.held));
    } catch {
      setErrorKey("common.error");
    } finally {
      setPosting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">{t("community.form.title")}</h2>
      <div className="field">
        <label className="field-label" htmlFor="post-topic">{t("community.form.topic")}</label>
        <select id="post-topic" className="select" value={topic} onChange={(event) => setTopic(event.target.value)}>
          {TOPICS.map((option) => (
            <option key={option} value={option}>{t(`community.topics.${option}`)}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="post-body">{t("community.form.body")}</label>
        <textarea
          id="post-body"
          className="textarea"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={t("community.form.placeholder")}
          maxLength={MAX_POST_LENGTH}
        />
        <span className="field-hint">{body.length}/{MAX_POST_LENGTH}</span>
      </div>
      <label className="checkbox field">
        <input type="checkbox" checked={contentWarning} onChange={(event) => setContentWarning(event.target.checked)} />
        <span>
          {t("community.form.warning")}
          <span className="field-hint block">{t("community.form.warningHint")}</span>
        </span>
      </label>
      {errorKey && (
        <Alert variant="warning">
          {t(errorKey)}{" "}
          {errorKey === "community.form.errorPhone" || errorKey === "community.form.errorHandle" ? (
            <Link to="/analyzer">{t("community.form.useAccountWatch")}</Link>
          ) : null}
        </Alert>
      )}
      {hurtfulWarning && (
        <Alert variant="warning" title={t("community.moderation.rephraseTitle")}>
          <p>{t("community.moderation.rephraseText")}</p>
          <div className="row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setHurtfulWarning(false)}>
              {t("community.moderation.edit")}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleSubmit(null, true)}>
              {t("community.moderation.postAnyway")}
            </button>
          </div>
        </Alert>
      )}
      <p className="field-hint">{t("community.form.postingAs", { name: nickname })}</p>
      <button type="submit" className="btn btn-primary" disabled={posting}>
        {t("community.form.submit")}
      </button>
    </form>
  );
}

export default function CommunityPage() {
  const t = useT();
  const [settings] = useSettings();
  const [nickname, setNicknameState] = useState(getNickname);
  const [topic, setTopic] = useState(null);
  const [posts, setPosts] = useState(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async (selectedTopic) => {
    try {
      const result = await listPosts(selectedTopic);
      setPosts(result.posts);
      setDemo(result.demo);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    setPosts(null);
    load(topic);
  }, [topic, load]);

  function handleNewNickname() {
    const name = generateNickname();
    setNickname(name);
    setNicknameState(name);
  }

  function handlePosted(postedTopic, held) {
    if (held) {
      setNotice({ variant: "info", text: t("community.moderation.held") });
      return;
    }
    setNotice({ variant: "success", text: t("community.form.posted") });
    if (topic && topic !== postedTopic) setTopic(null);
    else load(topic);
  }

  function handleReported(postId) {
    setPosts((current) => current.filter((post) => post.id !== postId));
    setNotice({ variant: "info", text: t("community.post.reported") });
  }

  return (
    <section>
      <PageHeader icon={Users} title={t("modules.community.title")} subtitle={t("modules.community.subtitle")} />

      <div className="community-layout">
        <div className="stack">
          {demo && <Alert variant="info">{t("community.demo")}</Alert>}
          {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

          <div className="option-chips" role="radiogroup" aria-label={t("community.form.topic")}>
            <label className={topic === null ? "option-chip selected" : "option-chip"}>
              <input type="radio" name="topic-filter" checked={topic === null} onChange={() => setTopic(null)} />
              {t("community.all")}
            </label>
            {TOPICS.map((option) => (
              <label key={option} className={topic === option ? "option-chip selected" : "option-chip"}>
                <input type="radio" name="topic-filter" checked={topic === option} onChange={() => setTopic(option)} />
                {t(`community.topics.${option}`)}
              </label>
            ))}
          </div>

          {error && <Alert variant="danger">{t("common.error")}</Alert>}
          {!posts && !error && <Spinner />}
          {posts && posts.length === 0 && (
            <div className="card">
              <EmptyState icon={Users} title={t("community.emptyTitle")}>{t("community.emptyText")}</EmptyState>
            </div>
          )}
          {posts?.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              nickname={nickname}
              blurSensitive={settings.blurSensitive}
              onReported={handleReported}
            />
          ))}
        </div>

        <aside className="stack">
          <div className="card">
            <h2 className="card-title">
              <ShieldCheck size={20} aria-hidden="true" />
              {t("community.identity.title")}
            </h2>
            <p className="muted">{t("community.identity.text")}</p>
            <p className="nickname">{nickname}</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleNewNickname}>
              <RefreshCw size={16} aria-hidden="true" />
              {t("community.identity.change")}
            </button>
          </div>

          <NewPostForm nickname={nickname} onPosted={handlePosted} />

          <div className="card">
            <h2 className="card-title">{t("community.rules.title")}</h2>
            <ul className="advice-list">
              {RULES.map((rule) => (
                <li key={rule}>{t(`community.rules.${rule}`)}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
