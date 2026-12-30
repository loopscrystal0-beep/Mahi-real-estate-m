import { GoogleGenAI } from '@google/genai';

export const MODEL_NAME = 'gemini-helium';

export function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

export const FOURTEEN_REQUIREMENTS = [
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

export const GENERATE_SYSTEM_INSTRUCTION = `You are a professional Real Estate Marketing Copywriter and WhatsApp Sales Expert.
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

export const REFINE_SYSTEM_INSTRUCTION = `You are a professional Real Estate Marketing Copywriter and WhatsApp Sales Expert refining an existing WhatsApp promotional message.

CRITICAL ZERO-HALLUCINATION RULES:
- Cross-check every single fact against the original Raw Project Details provided.
- NEVER invent prices, carpet areas, distances, RERA numbers, offers, approvals, towers, floors, or amenities not present in Raw Project Details.
- Preserve all WhatsApp native formatting (*bold*, clean separators, emojis) — never use double asterisks (**) or Markdown headings (##).
- Apply the user's refinement instruction cleanly and return the updated copy-ready WhatsApp message plus a brief 1-sentence summary of what changed.`;

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function getErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string };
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

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'GEMINI_API_KEY is not configured. Add it in Netlify Site configuration > Environment variables.',
    };
  }
  if (statusCode === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: statusCode,
      message: 'Gemini API key issue detected. Please check GEMINI_API_KEY in Netlify Environment variables.',
    };
  }
  if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached for the Gemini API. Please try again in a moment.',
    };
  }
  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: rawMessage,
  };
}

export async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const anyErr = err as { status?: number };
      const status = anyErr?.status;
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
