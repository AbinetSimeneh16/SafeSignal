import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, RotateCcw, Send, ShieldAlert } from "lucide-react";
import { Alert, PageHeader, Spinner } from "../components/ui";
import { assistantChat, getAIStatus } from "../features/ai/aiApi";
import { useLanguage } from "../i18n/LanguageContext";

const PROVIDER_NAMES = { anthropic: "Claude (Anthropic)", openai: "ChatGPT (OpenAI)" };

/** Where each tool key the AI suggests leads in the app. */
const TOOL_LINKS = {
  checker: { to: "/analyzer", label: "nav.analyzer" },
  account_lookup: { to: "/analyzer", label: "analyzer.tabs.account" },
  incident: { to: "/incidents", label: "incidents.tabs.report" },
  evidence: { to: "/incidents?tab=evidence", label: "incidents.tabs.evidence" },
  vault: { to: "/incidents?tab=evidence", label: "vault.title" },
  checkin: { to: "/emergency", label: "nav.emergency" },
  community: { to: "/community", label: "nav.community" },
  blackmail_help: { to: "/guides/blackmail", label: "guides.items.blackmail.title" },
  report_platforms: { to: "/guides/report-platforms", label: "guides.items.report-platforms.title" },
  takedown_letter: { to: "/guides/takedown-letter", label: "guides.items.takedown-letter.title" },
  tracking_checkup: { to: "/guides/tracking", label: "guides.items.tracking.title" },
  account_lockdown: { to: "/guides/lockdown", label: "guides.items.lockdown.title" },
  passwords: { to: "/guides/passwords", label: "guides.items.passwords.title" },
  document_abuse: { to: "/guides/document", label: "guides.items.document.title" },
  emotional_support: { to: "/guides/emotional", label: "guides.items.emotional.title" },
  school_letter: { to: "/guides/school-letter", label: "guides.items.school-letter.title" },
  help_directory: { to: "/guides/help-directory", label: "guides.items.help-directory.title" },
};

const FALLBACK_TOOLS = ["blackmail_help", "tracking_checkup", "report_platforms", "emotional_support", "help_directory", "checkin"];

function ToolLinks({ tools }) {
  const { t } = useLanguage();
  return (
    <div className="row chip-row tool-links">
      {tools
        .filter((key) => TOOL_LINKS[key])
        .map((key) => (
          <Link key={key} to={TOOL_LINKS[key].to} className="btn btn-secondary btn-sm">
            {t(TOOL_LINKS[key].label)}
          </Link>
        ))}
    </div>
  );
}

export default function AssistantPage() {
  const { t, tr, language } = useLanguage();
  const [status, setStatus] = useState(null);
  const [messages, setMessages] = useState([]); // {role, content, tools?}
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    getAIStatus().then(setStatus);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, busy]);

  async function send(text) {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError(false);
    try {
      const reply = await assistantChat(next.map(({ role, content: body }) => ({ role, content: body })), language);
      setMessages([...next, { role: "assistant", content: reply.reply, tools: reply.tools || [] }]);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const suggestions = tr("assistant.suggestions") || [];

  return (
    <section>
      <PageHeader icon={Bot} title={t("assistant.title")} subtitle={t("assistant.subtitle")} />
      <Alert variant="warning">
        <span className="hint-with-icon">
          <ShieldAlert size={18} aria-hidden="true" />
          {t("assistant.danger")}
        </span>
      </Alert>

      {!status && <Spinner />}

      {status && !status.ai_available && (
        <div className="card stack section-gap">
          <p>{t("assistant.unavailable")}</p>
          <ToolLinks tools={FALLBACK_TOOLS} />
        </div>
      )}

      {status?.ai_available && (
        <div className="card chat-card section-gap">
          <div className="chat-log" aria-live="polite">
            <div className="chat-bubble assistant">{t("assistant.intro")}</div>
            {messages.map((message, index) => (
              <div key={index} className={`chat-bubble ${message.role}`}>
                <p>{message.content}</p>
                {message.tools?.length > 0 && (
                  <>
                    <span className="field-hint">{t("assistant.tools")}</span>
                    <ToolLinks tools={message.tools} />
                  </>
                )}
              </div>
            ))}
            {busy && <div className="chat-bubble assistant muted">{t("assistant.thinking")}</div>}
            {error && <Alert variant="warning">{t("assistant.error")}</Alert>}
            <div ref={endRef} />
          </div>

          {messages.length === 0 && (
            <div className="row chip-row">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" className="btn btn-ghost btn-sm suggestion" onClick={() => send(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <label htmlFor="chat-message" className="visually-hidden">{t("assistant.placeholder")}</label>
            <textarea
              id="chat-message"
              className="textarea textarea-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(input);
                }
              }}
              placeholder={t("assistant.placeholder")}
              maxLength={2000}
              rows={2}
            />
            <div className="row">
              <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
                <Send size={18} aria-hidden="true" />
                {t("assistant.send")}
              </button>
              {messages.length > 0 && (
                <button type="button" className="btn btn-ghost" onClick={() => setMessages([])}>
                  <RotateCcw size={16} aria-hidden="true" />
                  {t("assistant.clear")}
                </button>
              )}
            </div>
          </form>
          <p className="field-hint">{t("assistant.privacy", { provider: PROVIDER_NAMES[status.provider] || "AI" })}</p>
        </div>
      )}
    </section>
  );
}
