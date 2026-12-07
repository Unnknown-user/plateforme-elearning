"use client";

import { useState, type FormEvent } from "react";
import { FileText, Loader2, SendHorizontal, Sparkles } from "lucide-react";
import { askAssistant } from "./actions";

type Message = { role: "user" | "assistant"; text: string; sources?: string[]; failed?: boolean };

const EXAMPLES = ["Que faire en cas d'incendie ?", "Comment se passe la première semaine d'un nouvel arrivant ?"];

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked || pending) return;
    // Les messages d'erreur et la question qui les a provoqués ne sont pas renvoyés à l'assistant.
    const history = messages.filter((m, i) => !m.failed && !messages[i + 1]?.failed).map(({ role, text }) => ({ role, text }));
    setMessages((m) => [...m, { role: "user", text: asked }]);
    setQuestion("");
    setPending(true);
    try {
      const answer = await askAssistant(history, asked);
      setMessages((m) => [
        ...m,
        answer.ok ? { role: "assistant", text: answer.text, sources: answer.sources } : { role: "assistant", text: answer.error, failed: true },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "La demande a échoué. Réessayez.", failed: true }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => ask(example)} className="rounded-full border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
              {example}
            </button>
          ))}
        </div>
      )}
      <ul aria-live="polite" className="space-y-3">
        {messages.map((message, i) => (
          <li key={i} className={message.role === "user" ? "flex justify-end" : "flex"}>
            <div
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-[var(--brand)] text-[var(--brand-contrast)]"
                  : message.failed
                    ? "bg-amber-50 text-amber-900"
                    : "bg-zinc-100 text-zinc-900"
              }`}
            >
              {message.text}
              {message.sources && message.sources.length > 0 && (
                <span className="mt-3 flex flex-wrap gap-2 border-t border-zinc-200 pt-2">
                  {message.sources.map((source) => (
                    <span key={source} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs text-zinc-700">
                      <FileText className="h-3 w-3" aria-hidden /> {source}
                    </span>
                  ))}
                </span>
              )}
            </div>
          </li>
        ))}
        {pending && (
          <li className="flex items-center gap-2 text-sm text-zinc-600">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> L&apos;assistant cherche dans vos documents…
          </li>
        )}
      </ul>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void ask(question);
        }}
        className="flex gap-2"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={1000}
          aria-label="Votre question"
          placeholder="Posez votre question…"
          className="min-w-0 flex-1 rounded-xl border border-zinc-400 bg-white p-3 text-sm text-zinc-900"
        />
        <button type="submit" disabled={pending || !question.trim()} className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-medium text-[var(--brand-contrast)] disabled:opacity-50">
          <SendHorizontal className="h-4 w-4" aria-hidden /> Envoyer
        </button>
      </form>
      <p className="flex items-center gap-1.5 text-xs text-zinc-600">
        <Sparkles className="h-3.5 w-3.5" aria-hidden /> Réponses générées par une IA (Claude) : vérifiez les points importants. Vos questions ne
        sont pas enregistrées par la plateforme ; n&apos;y mettez pas d&apos;informations personnelles.
      </p>
    </div>
  );
}
