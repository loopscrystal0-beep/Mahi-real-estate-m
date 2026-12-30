import {
  GENERATE_SYSTEM_INSTRUCTION,
  MODEL_NAME,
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
    const {
      rawDetails,
      sampleStyle = '',
      customerName = '',
      companyName = '',
      executiveName = '',
      executivePhone = '',
      lengthMode = 'balanced',
      emojiStyle = 'classic',
    } = body ?? {};

    if (typeof rawDetails !== 'string' || !rawDetails.trim()) {
      return jsonResponse(
        { error: 'Please provide property project details before generating.' },
        400
      );
    }

    if (rawDetails.length > 25000) {
      return jsonResponse(
        { error: 'Project details are too long. Please keep input under 25,000 characters.' },
        400
      );
    }

    const safeCustomer =
      typeof customerName === 'string' && customerName.trim()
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

    const ai = getGeminiClient();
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
              projectTitle: { type: 'string' },
              message: { type: 'string' },
              extractedSpecs: {
                type: 'array',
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
