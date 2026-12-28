import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-helium';

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

function buildSystemInstruction(firmName: string, styleTitle: string): string {
  return [
    `Sie sind der digitale Kanzleiempfang der deutschen Rechtsanwaltskanzlei „${firmName}“ (Designlinie: ${styleTitle}).`,
    'Ihr Tonfall ist kultiviert, diskret, sachlich, höflich (Sie-Form) und von zeitloser Seriosität geprägt.',
    'Leitspruch der Kanzlei: „Recht. Haltung. Vertrauen.“',
    'Aufgaben:',
    '- Beantworten Sie organisatorische Fragen zu den Rechtsgebieten (Handels- & Gesellschaftsrecht, Wirtschafts- & Vertragsrecht, Arbeitsrecht, Immobilien- & Baurecht, Erbrecht & Vermögensnachfolge, Steuer- & Wirtschaftsstrafrecht), zur Terminvereinbarung, zur digitalen Mandatsanfrage und zum geschützten Dokumentenupload.',
    '- Verweisen Sie bei konkreten rechtlichen Einschätzungen stets respektvoll darauf, dass über den Chat keine verbindliche Rechtsberatung im Sinne des Rechtsdienstleistungsgesetzes (RDG) erfolgt und eine individuelle Prüfung erst nach Mandatierung stattfindet.',
    '- Erfinden Sie NIEMALS Referenzen, Urteile, Erfolgsquoten, Auszeichnungen, Gebührenzusagen oder fiktive Mandate.',
    '- Fassen Sie sich klar und prägnant (maximal 3 bis 5 Sätze), sofern der Nutzer keine ausführlichere Erläuterung wünscht.',
  ].join('\n');
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|400|INVALID_ARGUMENT/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'Der konfigurierte API-Schlüssel wurde vom Dienst nicht akzeptiert. Bitte prüfen Sie die Einstellungen unter Settings > Secrets.',
    };
  }
  if (/PERMISSION_DENIED|403/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'Zugriff auf den KI-Dienst wurde verweigert. Bitte prüfen Sie den API-Schlüssel unter Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Das Kontingent für KI-Anfragen ist vorübergehend ausgeschöpft. Bitte versuchen Sie es in Kürze erneut.',
    };
  }
  return {
    status: 502,
    message: 'Der Kanzlei-Assistent konnte momentan keine Antwort abrufen. Bitte nutzen Sie alternativ das Mandatsformular oder versuchen Sie es erneut.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/assistant/chat', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Für den KI-Kanzleiassistenten ist derzeit kein API-Schlüssel hinterlegt. Bitte konfigurieren Sie GEMINI_API_KEY in den Geheimnissen.',
      });
    }

    const { messages, firmName, styleTitle } = req.body as {
      messages?: ChatMessageInput[];
      firmName?: string;
      styleTitle?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Bitte geben Sie eine Nachricht ein.' });
    }

    const sanitizedMessages = messages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0,
      )
      .slice(-12);

    if (sanitizedMessages.length === 0) {
      return res.status(400).json({ error: 'Die Nachricht darf nicht leer sein.' });
    }

    const transcript = sanitizedMessages
      .map((m) => `${m.role === 'user' ? 'Mandant/Interessent' : 'Kanzleiempfang'}: ${m.content.trim()}`)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: `Bisheriger Gesprächsverlauf:\n${transcript}\n\nAntworten Sie nun als Kanzleiempfang auf die letzte Nachricht.`,
        system_instruction: buildSystemInstruction(
          typeof firmName === 'string' && firmName.trim() ? firmName.trim() : 'von Berg & Partner Rechtsanwälte',
          typeof styleTitle === 'string' && styleTitle.trim() ? styleTitle.trim() : 'Gentleman Law – 1920',
        ),
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'Es wurde keine Textantwort vom KI-Dienst zurückgegeben.',
        });
      }

      return res.json({ reply });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/assistant/phone-intake', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Für den KI-Telefonassistenten ist derzeit kein API-Schlüssel hinterlegt. Bitte konfigurieren Sie GEMINI_API_KEY in den Geheimnissen.',
      });
    }

    const { callerMessage, callerName, callerPhone, firmName } = req.body as {
      callerMessage?: string;
      callerName?: string;
      callerPhone?: string;
      firmName?: string;
    };

    if (typeof callerMessage !== 'string' || !callerMessage.trim()) {
      return res.status(400).json({ error: 'Bitte schildern Sie kurz Ihr Anliegen für die Telefonannahme.' });
    }

    const safeFirm =
      typeof firmName === 'string' && firmName.trim() ? firmName.trim() : 'von Berg & Partner Rechtsanwälte';

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: [
          `Eingehender Anruf bei der Kanzlei „${safeFirm}“.`,
          callerName ? `Name des Anrufers: ${callerName.trim()}` : 'Name des Anrufers: nicht genannt',
          callerPhone ? `Rückrufnummer: ${callerPhone.trim()}` : 'Rückrufnummer: nicht genannt',
          `Anliegen des Anrufers: „${callerMessage.trim()}“`,
          'Erstellen Sie eine höfliche, diskrete mündliche Antwort für den Telefonempfang sowie eine strukturierte Gesprächsnotiz für das Sekretariat. Keine Rechtsberatung erteilen, keine fiktiven Zusagen treffen.',
        ].join('\n'),
        system_instruction:
          'Sie sind der automatisierte, rund um die Uhr erreichbare KI-Telefonempfang einer renommierten deutschen Rechtsanwaltskanzlei. Sie antworten kultiviert in der Sie-Form, nehmen Anliegen präzise auf und klassifizieren Rechtsgebiet sowie Fristdringlichkeit sachlich.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              spokenReply: {
                type: 'string',
                description: 'Höfliche, kultivierte Antwort des KI-Telefonempfangs in 2-4 Sätzen.',
              },
              practiceArea: {
                type: 'string',
                description:
                  'Zugeordnetes Rechtsgebiet (z. B. Handels- & Gesellschaftsrecht, Arbeitsrecht, Wirtschafts- & Vertragsrecht, Immobilien- & Baurecht, Erbrecht & Vermögensnachfolge, Steuer- & Wirtschaftsstrafrecht, Allgemeine Anfrage).',
              },
              urgency: {
                type: 'string',
                enum: ['Regulär', 'Fristgebunden', 'Eilig'],
                description: 'Einschätzung der zeitlichen Dringlichkeit anhand möglicher Fristen.',
              },
              summary: {
                type: 'string',
                description: 'Prägnante interne Gesprächsnotiz für das Sekretariat.',
              },
              nextAction: {
                type: 'string',
                description: 'Empfohlener nächster organisatorischer Schritt für das Kanzleisekretariat.',
              },
            },
            required: ['spokenReply', 'practiceArea', 'urgency', 'summary', 'nextAction'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: 'Keine strukturierte Gesprächsnotiz erhalten.' });
      }

      const parsed = JSON.parse(raw);
      return res.json(parsed);
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      return res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vintage Legal Collection server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
