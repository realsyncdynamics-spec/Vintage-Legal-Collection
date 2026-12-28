import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import type { ChatMessage, PhoneIntakeLog } from '../types';

interface AiAssistantWidgetProps {
  enabled: boolean;
  isOpen: boolean;
  activeMode: 'chat' | 'phone';
  firmName: string;
  styleTitle: string;
  onOpenChange: (open: boolean) => void;
  onModeChange: (mode: 'chat' | 'phone') => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const QUICK_PROMPTS = [
  'Wie läuft eine digitale Mandatsanfrage ab?',
  'Welche Rechtsgebiete deckt die Kanzlei ab?',
  'Wie kann ich Unterlagen vertraulich übermitteln?',
];

export function AiAssistantWidget({
  enabled,
  isOpen,
  activeMode,
  firmName,
  styleTitle,
  onOpenChange,
  onModeChange,
}: AiAssistantWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Willkommen beim digitalen Empfang der Kanzlei ${firmName}. Ich beantworte gerne organisatorische Fragen zu unseren Rechtsgebieten, zur Terminvereinbarung oder zur Mandatsanfrage. Bitte beachten Sie, dass hierüber keine individuelle Rechtsberatung erfolgt.`,
      timestamp: 'Empfang',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  // Phone assistant state
  const [callerName, setCallerName] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [callerMessage, setCallerMessage] = useState('');
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [phoneLogs, setPhoneLogs] = useState<PhoneIntakeLog[]>([]);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  if (!enabled) {
    return null;
  }

  const sendChatMessage = async (textToSend?: string) => {
    const content = (textToSend ?? chatInput).trim();
    if (!content || chatLoading) return;

    setChatError('');
    const nowTime = new Intl.DateTimeFormat('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: nowTime,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firmName,
          styleTitle,
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setChatError(
          data.error ||
            'Die Anfrage konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.',
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.reply as string,
          timestamp: new Intl.DateTimeFormat('de-DE', {
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()),
        },
      ]);
    } catch {
      setChatError(
        'Verbindung zum Kanzlei-Server fehlgeschlagen. Bitte prüfen Sie Ihre Netzwerkverbindung.',
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handlePhoneIntakeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callerMessage.trim() || phoneLoading) return;
    setPhoneError('');
    setPhoneLoading(true);

    try {
      const response = await fetch('/api/assistant/phone-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firmName,
          callerName: callerName.trim(),
          callerPhone: callerPhone.trim(),
          callerMessage: callerMessage.trim(),
        }),
      });

      const data = (await response.json()) as {
        spokenReply?: string;
        practiceArea?: string;
        urgency?: 'Regulär' | 'Fristgebunden' | 'Eilig';
        summary?: string;
        nextAction?: string;
        error?: string;
      };

      if (!response.ok || !data.spokenReply) {
        setPhoneError(
          data.error || 'Der KI-Telefonassistent konnte momentan keine Notiz erstellen.',
        );
        return;
      }

      const log: PhoneIntakeLog = {
        id: crypto.randomUUID(),
        createdAt: new Intl.DateTimeFormat('de-DE', {
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date()),
        callerName: callerName.trim() || 'Nicht genannt',
        callerPhone: callerPhone.trim() || 'Nicht genannt',
        callerMessage: callerMessage.trim(),
        spokenReply: data.spokenReply,
        practiceArea: data.practiceArea ?? 'Allgemeine Anfrage',
        urgency: data.urgency ?? 'Regulär',
        summary: data.summary ?? '',
        nextAction: data.nextAction ?? '',
      };

      setPhoneLogs((prev) => [log, ...prev]);
      setCallerMessage('');
    } catch {
      setPhoneError(
        'Verbindung zum KI-Telefonassistenten fehlgeschlagen. Bitte versuchen Sie es erneut.',
      );
    } finally {
      setPhoneLoading(false);
    }
  };

  const toggleVoiceDictation = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechCtor) {
      setPhoneError(
        'Spracheingabe wird von diesem Browser nicht unterstützt. Bitte geben Sie Ihr Anliegen schriftlich ein.',
      );
      return;
    }

    setPhoneError('');
    const recognition = new SpeechCtor();
    recognition.lang = 'de-DE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setCallerMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setPhoneError('Die Spracheingabe konnte nicht gestartet werden. Bitte tippen Sie Ihr Anliegen ein.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const speakReply = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = 0.96;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <>
      {/* Discreet Floating Trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 border px-4 py-3 text-xs font-medium tracking-[0.1em] uppercase shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-button)',
          }}
          aria-label="Kanzlei-Empfang und KI-Assistent öffnen"
        >
          <MessageSquare
            className="h-4 w-4"
            style={{ color: 'var(--accent)' }}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Kanzlei-Assistent</span>
        </button>
      )}

      {/* Slide-over Drawer */}
      {isOpen && (
        <div
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-strong)',
          }}
          role="dialog"
          aria-modal="false"
          aria-label="Optionaler KI-Telefonassistent und Website-Chatbot"
        >
          {/* Drawer Header */}
          <div
            className="flex items-center justify-between gap-4 border-b px-6 py-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div>
              <h3
                className="font-display text-xl font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Digitaler Kanzlei-Empfang
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Optionales KI-Modul · Keine Rechtsberatung i. S. d. RDG
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 w-10 items-center justify-center border cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
                borderRadius: 'var(--radius-button)',
              }}
              aria-label="Kanzlei-Assistent schließen"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div
            className="grid grid-cols-2 gap-1 border-b p-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => onModeChange('chat')}
              className="inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor:
                  activeMode === 'chat' ? 'var(--accent)' : 'transparent',
                color:
                  activeMode === 'chat'
                    ? 'var(--accent-contrast)'
                    : 'var(--text-secondary)',
                borderRadius: 'var(--radius-button)',
              }}
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Website-Chatbot</span>
            </button>

            <button
              type="button"
              onClick={() => onModeChange('phone')}
              className="inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor:
                  activeMode === 'phone' ? 'var(--accent)' : 'transparent',
                color:
                  activeMode === 'phone'
                    ? 'var(--accent-contrast)'
                    : 'var(--text-secondary)',
                borderRadius: 'var(--radius-button)',
              }}
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>KI-Telefonassistent</span>
            </button>
          </div>

          {/* MODE 1: Website Chatbot */}
          {activeMode === 'chat' && (
            <>
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className="max-w-[88%] border px-4 py-3 text-sm leading-relaxed"
                      style={{
                        backgroundColor:
                          msg.role === 'user'
                            ? 'var(--bg-accent-soft)'
                            : 'var(--bg-surface)',
                        borderColor:
                          msg.role === 'user'
                            ? 'var(--border-strong)'
                            : 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      {msg.content}
                    </div>
                    <span
                      className="font-mono-ref mt-1 text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {msg.role === 'user' ? 'Sie' : 'Empfang'} · {msg.timestamp}
                    </span>
                  </div>
                ))}

                {chatLoading && (
                  <div
                    className="border px-4 py-3 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Antwort wird formuliert…
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="border px-4 py-3 text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--secondary-warm)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {chatError}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Starter Prompts */}
              {messages.length <= 2 && (
                <div
                  className="border-t px-5 py-3 space-y-1.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Häufige organisatorische Fragen:
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendChatMessage(q)}
                        className="border px-3 py-2 text-left text-xs transition-colors cursor-pointer hover:opacity-85"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                          borderRadius: 'var(--radius-button)',
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChatMessage();
                }}
                className="flex items-center gap-2 border-t p-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ihre Frage an den Kanzlei-Empfang…"
                  aria-label="Nachricht an den Kanzlei-Empfang"
                  className="flex-1 border px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                    borderRadius: 'var(--radius-button)',
                  }}
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="inline-flex h-10 w-10 items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                  aria-label="Nachricht senden"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}

          {/* MODE 2: KI-Telefonassistent */}
          {activeMode === 'phone' && (
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <div
                className="border p-4 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Der optionale <strong>KI-Telefonassistent</strong> nimmt Anrufe außerhalb
                der Sekretariatszeiten diskret entgegen, ordnet das Rechtsgebiet sowie
                etwaige Fristen ein und erstellt eine strukturierte Gesprächsnotiz für das
                zuständige Dezernat.
              </div>

              <form onSubmit={handlePhoneIntakeSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="phone-caller-name"
                      className="block text-[11px] uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Anrufer (optional)
                    </label>
                    <input
                      id="phone-caller-name"
                      type="text"
                      value={callerName}
                      onChange={(e) => setCallerName(e.target.value)}
                      placeholder="Name"
                      className="mt-1.5 w-full border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                        borderRadius: 'var(--radius-button)',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone-caller-tel"
                      className="block text-[11px] uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Rückrufnummer (optional)
                    </label>
                    <input
                      id="phone-caller-tel"
                      type="tel"
                      value={callerPhone}
                      onChange={(e) => setCallerPhone(e.target.value)}
                      placeholder="+49 ..."
                      className="mt-1.5 w-full border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                        borderRadius: 'var(--radius-button)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="phone-caller-msg"
                      className="block text-[11px] uppercase tracking-wider"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Gesprochenes Anliegen *
                    </label>
                    <button
                      type="button"
                      onClick={toggleVoiceDictation}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Aufnahme stoppen</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Per Mikrofon einsprechen</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    id="phone-caller-msg"
                    rows={3}
                    required
                    value={callerMessage}
                    onChange={(e) => setCallerMessage(e.target.value)}
                    placeholder="Beispiel: Guten Tag, ich habe gestern eine fristlose Kündigung erhalten und bitte um einen kurzfristigen Rückruf."
                    className="mt-1.5 w-full border px-3 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                      borderRadius: 'var(--radius-button)',
                    }}
                  />
                </div>

                {phoneError && (
                  <p
                    role="alert"
                    className="border px-3.5 py-2.5 text-xs"
                    style={{
                      borderColor: 'var(--secondary-warm)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {phoneError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={phoneLoading || !callerMessage.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs font-medium uppercase tracking-wider disabled:opacity-45 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                    borderRadius: 'var(--radius-button)',
                  }}
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {phoneLoading
                      ? 'Anruf wird entgegengenommen…'
                      : 'Telefonannahme starten'}
                  </span>
                </button>
              </form>

              {/* Structured Call Logs */}
              {phoneLogs.length > 0 && (
                <div className="space-y-4 pt-2">
                  <h4
                    className="text-xs font-medium uppercase tracking-[0.12em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Erstellte Gesprächsnotizen ({phoneLogs.length})
                  </h4>

                  {phoneLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border p-4 space-y-3"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium" style={{ color: 'var(--accent)' }}>
                          {log.practiceArea}
                        </span>
                        <span className="font-mono-ref" style={{ color: 'var(--text-muted)' }}>
                          {log.urgency} · {log.createdAt}
                        </span>
                      </div>

                      <div
                        className="border-t pt-3 text-xs leading-relaxed"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                            Antwort des Telefonempfangs
                          </span>
                          <button
                            type="button"
                            onClick={() => speakReply(log.spokenReply)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Vorlesen</span>
                          </button>
                        </div>
                        <p className="italic">„{log.spokenReply}“</p>
                      </div>

                      <dl
                        className="border-t pt-3 space-y-1.5 text-xs"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <div>
                          <dt className="inline font-medium" style={{ color: 'var(--text-muted)' }}>
                            Sekretariatsnotiz:{' '}
                          </dt>
                          <dd className="inline" style={{ color: 'var(--text-secondary)' }}>
                            {log.summary}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-medium" style={{ color: 'var(--text-muted)' }}>
                            Nächster Schritt:{' '}
                          </dt>
                          <dd className="inline" style={{ color: 'var(--text-secondary)' }}>
                            {log.nextAction}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
