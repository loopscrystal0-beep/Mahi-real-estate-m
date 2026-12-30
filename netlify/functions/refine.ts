import {
  MODEL_NAME,
  REFINE_SYSTEM_INSTRUCTION,
  getErrorInfo,
  getGeminiClient,
  jsonResponse,
  runWithRetry,
} from './_shared.ts';

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const { currentMessage, rawDetails, instruction, sampleStyle = '' } = body ?? {};

    if (typeof currentMessage !== 'string' || !currentMessage.trim()) {
      return jsonResponse({ error: 'Generate a message before refining it.' }, 400);
    }
    if (typeof instruction !== 'string' || !instruction.trim()) {
      return jsonResponse({ error: 'Please enter a refinement instruction.' }, 400);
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
      typeof rawDetails === 'string' && rawDetails.trim()
        ? rawDetails.trim()
        : '(Use only facts already present in the current message.)',
      `"""`,
      typeof sampleStyle === 'string' && sampleStyle.trim()
        ? `\nSTYLE REFERENCE (STRUCTURE ONLY, NO FACTS):\n"""\n${sampleStyle.trim().slice(0, 8000)}\n"""`
        : '',
    ].join('\n');

    const ai = getGeminiClient();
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
              message: { type: 'string' },
              summary: { type: 'string' },
            },
            required: ['message', 'summary'],
          },
        },
      })
    );

    const jsonStr = interaction.output_text?.trim();
    if (!jsonStr) {
      return jsonResponse(
        { error: 'The model returned an empty response. Please try again.' },
        502
      );
    }

    return jsonResponse(JSON.parse(jsonStr));
  } catch (err) {
    const info = getErrorInfo(err);
    return jsonResponse({ error: info.message }, info.status);
  }
};
