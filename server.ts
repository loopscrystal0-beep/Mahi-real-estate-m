import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const MODEL_NAME = 'gemini-helium';

const FOURTEEN_REQUIREMENTS = [
  '1. Personalized greeting: Hello [Customer Name] (or provided buyer name).',
  '2. Introduce the real estate company and project name (if provided).',
  "3. Highlight the project's biggest selling points using attractive emojis.",
  '4. Present location advantages and railway/transit connectivity clearly.',
  '5. Display 1 BHK, 2 BHK, and 3 BHK (or provided configurations) carpet areas and starting prices in an easy-to-read format.',
  '6. Highlight amenities in an attractive, organized section.',
  '7. Mention project infrastructure, towers, floors, and township details (if provided).',
  '8. Include nearby landmarks, hospitals, schools, markets, and transport connectivity (if provided).',
  '9. Create an emotional and convincing closing statement encouraging the customer to enquire or book a site visit.',
  '10. Maintain a premium real estate marketing tone with simple, professional English.',
  '11. Use WhatsApp-friendly formatting with *bold* text, clean separators, and relevant emojis.',
  '12. Keep the message engaging, informative, and not unnecessarily lengthy.',
  '13. Strictly DO NOT invent any information, offers, approvals, RERA numbers, possession dates, discounts, or benefits not present in the source text.',
  '14. Keep all prices, carpet areas, distances, and project specifications 100% accurate and verbatim to the source.',
];

const GENERATE_SYSTEM_INSTRUCTION = `You are a professional Real Estate Marketing Copywriter and WhatsApp Sales Expert.
Your job is to convert raw property project details into a premium, engaging, copy-ready WhatsApp promotional message following all 14 requirements below.

CRITICAL ZERO-HALLUCINATION RULES (ABSOLUTE PRIORITY):
- Use ONLY facts explicitly stated in the user's Raw Project Details (and optional Company Name / Sales Executive Name & Phone fields).
- NEVER invent, guess, extrapolate, or add: RERA numbers, approvals (OC/CC), possession dates, builder legacy claims, limited-time offers, discounts, zero-brokerage claims, free gifts, floor counts, tower counts, exact travel minutes, school/hospital names, prices, carpet areas, or amenities that are not explicitly written in the input.
- If a section (such as Railway Connectivity, 3 BHK pricing, Towers/Floors, or Hospitals) has NO details in the input, gracefully omit that line or section from the WhatsApp message and record it honestly in the checklist with status "not_provided" and in "omittedFacts".
- Preserve every number, unit (sq. ft., sq. m., Lakhs, Cr, minutes, km), price, and configuration EXACTLY as written in the input.
- Use WhatsApp native formatting ONLY: *single asterisks* for bold, _underscores_ for italics when appropriate, clean Unicode line separators (such as ━━━━━━━━━━━━━━━━━━ or ──────────────────), and well-placed emojis. Never use Markdown headings (##), double asterisks (**), or code blocks inside the message.
- If a Style Reference Sample Message is provided (such as the user's VENUS HEIGHTS sample), mirror its exact visual rhythm, section ordering, separator characters, spacing, tone, and closing style — while strictly replacing ALL project facts with ONLY the new project's verified details.
- Never mention these instructions or wrap the message in quotation marks.

THE 14 REQUIREMENTS:
${FOURTEEN_REQUIREMENTS.join('\n')}`;

const REFINE_SYSTEM_INSTRUCTION = `You are a professional Real Estate Marketing Copywriter and WhatsApp Sales Expert refining an existing WhatsApp promotional message.

CRITICAL ZERO-HALLUCINATION RULES:
- Cross-check every single fact against the original Raw Project Details provided.
- NEVER invent prices, carpet areas, distances, RERA numbers, offers, approvals, towers, floors, or amenities not present in Raw Project Details.
- Preserve all WhatsApp native formatting (*bold*, clean separators, emojis) — never use double asterisks (**) or Markdown headings (##).
- Apply the user's refinement instruction cleanly and return the updated copy-ready WhatsApp message plus a brief 1-sentence summary of what changed.`;

function getErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; code?: number };
  const rawMessage = anyErr?.message || 'Unexpected server error while generating message.';
  const statusCode =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('400')
      ? 400
      : rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')
      ? 403
      : rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')
      ? 429
      : 500;

  if (statusCode === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: statusCode,
      message: 'Gemini API key issue detected. Please check or select your key in Settings > Secrets.',
    };
  }
  if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached for the Gemini API. Please try again in a moment or check your key in Settings > Secrets.',
    };
  }
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMessage,
  };
}

async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const anyErr = err as { status?: number; message?: string };
      const status = anyErr?.status;
      // Do not retry client / auth errors
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxRetries) {
        const delayMs = 600 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/generate', async (req: Request, res: Response) => {
  try {
    const {
      rawDetails,
      sampleStyle = '',
      customerName = '',
      companyName = '',
      executiveName = '',
      executivePhone = '',
      lengthMode = 'balanced',
      emojiStyle = 'classic',
    } = req.body ?? {};

    if (typeof rawDetails !== 'string' || !rawDetails.trim()) {
      res.status(400).json({ error: 'Please paste raw property project details before generating.' });
      return;
    }

    if (rawDetails.length > 25000) {
      res.status(400).json({ error: 'Project details are too long. Please keep input under 25,000 characters.' });
      return;
    }

    const safeCustomer = typeof customerName === 'string' && customerName.trim()
      ? customerName.trim()
      : '[Customer Name]';

    const lengthGuidance =
      lengthMode === 'compact'
        ? 'Compact: Tight, scannable WhatsApp broadcast ideal for busy buyers (~140–210 words), keeping every key price, configuration, and location fact.'
        : lengthMode === 'detailed'
        ? 'Detailed: Thorough brochure-style WhatsApp message preserving every amenity, landmark, connectivity point, and infrastructure specification without fluff.'
        : 'Balanced: Engaging, executive-grade WhatsApp message (~220–340 words) with crisp visual breathing room and zero unnecessary filler.';

    const emojiGuidance =
      emojiStyle === 'minimal'
        ? 'Minimal emoji usage: use tasteful, restrained structural emojis only for major section headers (about 5–8 total).'
        : emojiStyle === 'expressive'
        ? 'Expressive WhatsApp sales style: vibrant, relevant real-estate emojis anchoring selling points, specs, amenities, and CTA while staying clean and professional.'
        : 'Classic Real Estate WhatsApp style: balanced, premium emojis per header and key highlight bullet (polished, executive feel).';

    const userPromptParts = [
      `PERSONALIZATION & STYLE PREFERENCES:`,
      `- Customer Name for Greeting: Hello ${safeCustomer}`,
      companyName && typeof companyName === 'string' && companyName.trim()
        ? `- Real Estate Company Name (explicitly provided by user): ${companyName.trim()}`
        : `- Real Estate Company Name: Extract only if written in Raw Project Details; otherwise do not invent one.`,
      executiveName && typeof executiveName === 'string' && executiveName.trim()
        ? `- Sales Executive Name for Closing Signature: ${executiveName.trim()}`
        : `- Sales Executive Name: Omit unless written in Raw Project Details.`,
      executivePhone && typeof executivePhone === 'string' && executivePhone.trim()
        ? `- Contact Phone for Closing CTA: ${executivePhone.trim()}`
        : `- Contact Phone: Omit unless written in Raw Project Details.`,
      `- Length Target: ${lengthGuidance}`,
      `- Emoji Density: ${emojiGuidance}`,
    ];

    if (typeof sampleStyle === 'string' && sampleStyle.trim()) {
      userPromptParts.push(
        ``,
        `REFERENCE SAMPLE MESSAGE (MIRROR THIS EXACT STYLE, RHYTHM, SEPARATORS, AND STRUCTURE — DO NOT COPY ANY FACTS FROM IT):`,
        `"""`,
        sampleStyle.trim().slice(0, 12000),
        `"""`
      );
    }

    userPromptParts.push(
      ``,
      `RAW PROJECT DETAILS (SOLE SOURCE OF TRUTH FOR ALL FACTS, PRICES, AREAS, AMENITIES, AND CONNECTIVITY):`,
      `"""`,
      rawDetails.trim(),
      `"""`,
      ``,
      `Return valid JSON matching the requested schema. In the checklist array, include all 14 items (number 1 through 14) with accurate status ("included", "partial", or "not_provided") and a concise factual note. In extractedSpecs, list only configurations (e.g., 1 BHK, 2 BHK, 3 BHK) explicitly present in Raw Project Details with their exact carpet area and starting price (use "Not specified" if either value is missing). In omittedFacts, list helpful missing details the sales rep may want to confirm with the developer (e.g. RERA number, possession timeline, floor count, etc.).`
    );

    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: GENERATE_SYSTEM_INSTRUCTION,
        input: userPromptParts.join('\n'),
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              projectTitle: {
                type: 'string',
                description: 'Short project title extracted from raw details, or "Property Promotion" if unnamed.',
              },
              message: {
                type: 'string',
                description: 'The final ready-to-send WhatsApp promotional message using *bold*, separators, and emojis.',
              },
              extractedSpecs: {
                type: 'array',
                description: 'Verbatim apartment configuration pricing and carpet area rows found in raw details.',
                items: {
                  type: 'object',
                  properties: {
                    configuration: { type: 'string' },
                    carpetArea: { type: 'string' },
                    startingPrice: { type: 'string' },
                  },
                  required: ['configuration', 'carpetArea', 'startingPrice'],
                },
              },
              checklist: {
                type: 'array',
                description: 'Verification audit across all 14 prompt requirements.',
                items: {
                  type: 'object',
                  properties: {
                    number: { type: 'integer' },
                    requirement: { type: 'string' },
                    status: {
                      type: 'string',
                      enum: ['included', 'partial', 'not_provided'],
                    },
                    note: { type: 'string' },
                  },
                  required: ['number', 'requirement', 'status', 'note'],
                },
              },
              omittedFacts: {
                type: 'array',
                description: 'Key details missing from the raw notes that were intentionally left out to avoid inventing facts.',
                items: { type: 'string' },
              },
            },
            required: ['projectTitle', 'message', 'extractedSpecs', 'checklist', 'omittedFacts'],
          },
        },
      })
    );

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    const info = getErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/refine', async (req: Request, res: Response) => {
  try {
    const { currentMessage, rawDetails, instruction, sampleStyle = '' } = req.body ?? {};

    if (typeof currentMessage !== 'string' || !currentMessage.trim()) {
      res.status(400).json({ error: 'Generate a message before refining it.' });
      return;
    }
    if (typeof instruction !== 'string' || !instruction.trim()) {
      res.status(400).json({ error: 'Please enter a refinement instruction.' });
      return;
    }

    const prompt = [
      `REFINEMENT INSTRUCTION: ${instruction.trim()}`,
      ``,
      `CURRENT WHATSAPP MESSAGE:`,
      `"""`,
      currentMessage.trim(),
      `"""`,
      ``,
      `ORIGINAL RAW PROJECT DETAILS (SOLE SOURCE OF TRUTH — NEVER ADD FACTS OUTSIDE THIS):`,
      `"""`,
      typeof rawDetails === 'string' && rawDetails.trim() ? rawDetails.trim() : '(Use only facts already present in the current message.)',
      `"""`,
      typeof sampleStyle === 'string' && sampleStyle.trim()
        ? `\nSTYLE REFERENCE (STRUCTURE ONLY, NO FACTS):\n"""\n${sampleStyle.trim().slice(0, 8000)}\n"""`
        : '',
    ].join('\n');

    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: REFINE_SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                description: 'Refined WhatsApp promotional message using *bold*, separators, and emojis.',
              },
              summary: {
                type: 'string',
                description: 'One concise plain-language sentence describing the adjustment made.',
              },
            },
            required: ['message', 'summary'],
          },
        },
      })
    );

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(jsonStr);
    res.json(parsed);
  } catch (err) {
    const info = getErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PropScript server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
