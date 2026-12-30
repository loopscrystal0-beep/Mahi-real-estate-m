import { PropertyPhoto, StyleTemplate } from './types';

export const MAHI_LOGO_IMAGE = '/assets/aistudio/XRecorder_Edited_20261229_01_ca878eda.jpg';
export const MAHI_PHONE_DISPLAY = '+91 99308 67661';
export const MAHI_PHONE_TEL = '+919930867661';
export const MAHI_PHONE_DIGITS = '919930867661';

export const PROJECT_PHOTOS: PropertyPhoto[] = [
  {
    id: 'photo-vedant-lobby',
    src: '/assets/aistudio/IMG-20261229-WA0004_9eddd0e9.jpg',
    title: 'Vedant Millenia Lobby',
    caption: 'Double-height entrance lobby with backlit marble wall and reception lounge',
  },
  {
    id: 'photo-tower-exterior',
    src: '/assets/aistudio/IMG-20261229-WA0012_fe94b814.jpg',
    title: 'Tower Exterior',
    caption: 'High-rise facade elevation with circular accents and stilt columns',
  },
  {
    id: 'photo-reception-lounge',
    src: '/assets/aistudio/IMG-20261229-WA0008_318d9799.jpg',
    title: 'Reception Lounge',
    caption: 'Modern concrete lounge area with fluted feature wall and seating',
  },
  {
    id: 'photo-modular-kitchen',
    src: '/assets/aistudio/IMG-20261229-WA0009_6510f546.jpg',
    title: 'Modular Kitchen',
    caption: 'Vedant Millenia parallel-platform kitchen with wooden cabinets and granite counters',
  },
  {
    id: 'photo-bedroom-interior',
    src: '/assets/aistudio/IMG-20261229-WA0015_eb481988.jpg',
    title: 'Bedroom Interior',
    caption: 'Bedroom with teal tufted headboard, gold accents, wardrobe, and cove lighting',
  },
  {
    id: 'photo-bathroom-interior',
    src: '/assets/aistudio/IMG-20261229-WA0014_b95c66c2.jpg',
    title: 'Bathroom Interior',
    caption: 'Vedant Millenia bathroom with beige wall tiles, overhead shower, and wall-hung fittings',
  },
  {
    id: 'photo-aastha-omkar-lobby',
    src: '/assets/aistudio/IMG-20261229-WA0016_845427fd.jpg',
    title: 'Aastha Omkar Lobby',
    caption: 'Grand entrance reception lobby with marble desk, chandelier, and feature lighting',
  },
];

export const HERO_BANNER_IMAGE = PROJECT_PHOTOS[0].src;

export const FOURTEEN_REQUIREMENTS_LIST: Array<{ number: number; title: string; detail: string }> = [
  { number: 1, title: 'Personalized Greeting', detail: 'Opens with Hello [Customer Name] or the specified buyer name.' },
  { number: 2, title: 'Company & Project Intro', detail: 'Introduces the real estate firm and project name when provided.' },
  { number: 3, title: 'Key Selling Points', detail: 'Highlights the strongest project advantages using relevant emojis.' },
  { number: 4, title: 'Location & Transit', detail: 'Clearly presents location advantages and railway/commute connectivity.' },
  { number: 5, title: 'Configurations & Pricing', detail: 'Easy-to-read 1 BHK, 2 BHK, and 3 BHK carpet areas and starting prices.' },
  { number: 6, title: 'Amenities Showcase', detail: 'Organized, attractive listing of provided residential amenities.' },
  { number: 7, title: 'Project Infrastructure', detail: 'Covers towers, floors, and township layout details when stated.' },
  { number: 8, title: 'Nearby Landmarks', detail: 'Hospitals, schools, markets, and transport access from the source notes.' },
  { number: 9, title: 'Convincing Closing CTA', detail: 'Warm, persuasive ending inviting enquiries or a site visit booking.' },
  { number: 10, title: 'Executive Tone', detail: 'Simple, polished, premium English suited for real estate buyers.' },
  { number: 11, title: 'WhatsApp Formatting', detail: 'Uses *bold* highlights, crisp dividers, and clean emoji spacing.' },
  { number: 12, title: 'Optimal Length', detail: 'Engaging and scannable without unnecessary filler or walls of text.' },
  { number: 13, title: 'Zero Invented Facts', detail: 'Never fabricates offers, approvals, RERA numbers, or unstated benefits.' },
  { number: 14, title: 'Verbatim Accuracy', detail: 'Every price, carpet area, unit, and specification matches the source.' },
];

export const DEFAULT_STYLE_TEMPLATES: StyleTemplate[] = [
  {
    id: 'builtin-standard-14',
    name: '14-Point Executive Format',
    description: 'Structured brochure-style WhatsApp layout with bold section headings and clean horizontal dividers.',
    isBuiltIn: true,
    sampleText: `Hello [Customer Name]

Warm greetings from *[Company Name]*!
We are pleased to introduce *[Project Name]* — [brief one-line headline strictly from provided highlights].

━━━━━━━━━━━━━━━━━━
✨ *WHY CHOOSE [PROJECT NAME]*
• [Key selling point 1]
• [Key selling point 2]
• [Key selling point 3]

━━━━━━━━━━━━━━━━━━
📍 *LOCATION & CONNECTIVITY*
• [Railway station / highway / transit connectivity]

━━━━━━━━━━━━━━━━━━
🏡 *CONFIGURATIONS & STARTING PRICES*
• *1 BHK* | Carpet: [exact area] | Starting: [exact price]
• *2 BHK* | Carpet: [exact area] | Starting: [exact price]
• *3 BHK* | Carpet: [exact area] | Starting: [exact price]

━━━━━━━━━━━━━━━━━━
🌿 *AMENITIES*
• [Amenity list strictly from project details]

━━━━━━━━━━━━━━━━━━
🏢 *PROJECT DETAILS*
• [Towers, floors, and township info strictly from input]

━━━━━━━━━━━━━━━━━━
🏫 *NEARBY LANDMARKS*
• [Hospitals, schools, markets & transport]

━━━━━━━━━━━━━━━━━━
[Warm, emotional closing encouraging enquiry or site visit booking.]`,
  },
  {
    id: 'builtin-compact-broadcast',
    name: 'Concise Broadcast Format',
    description: 'Tighter vertical layout designed for quick mobile reading and direct WhatsApp follow-ups.',
    isBuiltIn: true,
    sampleText: `Hello [Customer Name]

*[Company Name]* brings you *[Project Name]* at [Location].

✨ *Highlights*
• [Highlight 1] · [Highlight 2]
• [Connectivity highlight]

🏡 *Residences*
• *1 BHK* — [Area] | [Price]
• *2 BHK* — [Area] | [Price]
• *3 BHK* — [Area] | [Price]

🌿 *Amenities & Details*
[Concise comma or bullet summary of stated amenities and tower specs]

📍 *Around You:* [Hospitals, schools, markets from source]

Reply to this message to schedule your private site visit at your convenience.`,
  },
];

export const VEDANT_MILLENIA_RAW_DETAILS = `*THARWANI INFRASTRUCTURE**PRESENT**VEDANT MILLENIA**POWERED BY -MOHAN THARWANI**MEGA TOWNSHIP PROJECT*- 5 Tower - *East & West**- 22 Acres Land Parcel**- 25 Storey Tower* *-  8 Units Per floor* 🔽*1 BHKs - 3 Unit Per Floor**2 BHKs - 5 Unit Per Floor* *- 3 Lifts & 2 Stair Case*- *Ground floor* *- Parking* *1 BHKs - Carpet Area**430 - sq. Ft**Pricing Starts from 27.99 * Lakhs (onwards)**2 BHKs - Carpet Area**555 sq.ft* - *620 sq.ft**Pricing Starts from* *38.99 * Lakhs (onwards)**3bhk - carpet Area***990sq.ft**Pricing Starts from*  *57.99 * Lakhs (Onwards)**Government Taxes as Applicable At The Time of Registration*- *Amenities*:-  *👉 22 acres Township of Cluster/Phase wise development.**👉 20000 sq.ft. of a  Club House With Varieties of Amenities Like**Lavish Banquet's & Party Hall**🏋🚴💪Gym**Indoor Game Room**🧘‍♀️Yoga Room* *Meditation Room**Creche**🏫📚Library**Saloon & 🧖‍♀️Spa Centre**Mini 🍿Theater**🕌Temple**Squash Court**Cafeteria**Sitting Area**Swimming 🏊Pool**Kids Playing Area**Gazebo Seating**👉 400+ Happy Families**👉 Leave Healthy life in a Pollution free Environment**👉Just open windows & Enjoy 180 degree   beautiful view of  *River & lush green nature**👉 Attractive Elevation* *👉 High Quality Construction* *👉 Luxuries Amenities* *👉 3 minutes walking distance from Titwala Mahaganpati Temple.* *👉 Near by market place & Hospital* *👉 Near by School & College* *👉Zero Pollution Area Near by Project**👉 2 km from 🚆Titwala Railway Station**👉 10minutes walking distance from new proposed Guravali Railway Station**👉 Connected Ring Road direct takes to Kalyan and Murbad Highway, Ale Phata Road, Nashik Highway**Up Coming JNPT- Ahemdabad Express Highway Connectivity*🛣️*🛣️SAMRIDHI MAHA MARG EXPRESS HIGHWAY🛣️*`;

export const SAMPLE_RAW_PROJECT_BRIEF = VEDANT_MILLENIA_RAW_DETAILS;

export const VEDANT_MILLENIA_RESULT = {
  projectTitle: 'Vedant Millenia — Titwala',
  message: `Hello [Customer Name]

Warm greetings from *Mahi Real Estate*!
We are proud to present *VEDANT MILLENIA* by *Tharwani Infrastructure* (Powered by Mohan Tharwani) — a landmark *Mega Township Project* offering serene living in a zero-pollution environment.

━━━━━━━━━━━━━━━━━━
✨ *WHY CHOOSE VEDANT MILLENIA*
• 400+ Happy Families already part of the community
• 180° scenic views of the *River & lush green nature* right from your windows
• Healthy lifestyle in a pollution-free surrounding
• Attractive elevation, high-quality construction & luxury amenities

━━━━━━━━━━━━━━━━━━
🏡 *CONFIGURATIONS & STARTING PRICES*
• *1 BHK* | Carpet: *430 sq. ft.* | Starting from *₹27.99 Lakhs* (onwards)
• *2 BHK* | Carpet: *555 – 620 sq. ft.* | Starting from *₹38.99 Lakhs* (onwards)
• *3 BHK* | Carpet: *990 sq. ft.* | Starting from *₹57.99 Lakhs* (onwards)
_Note: Government taxes as applicable at the time of registration._

━━━━━━━━━━━━━━━━━━
🏢 *TOWNSHIP & TOWER DETAILS*
• *22 Acres* Land Parcel (Cluster / Phase-wise development)
• *5 Towers* (East & West) · *25-Storey* Towers
• *8 Units per Floor* (1 BHK: 3 units · 2 BHK: 5 units)
• *3 Lifts & 2 Staircases* per tower
• Ground Floor Parking

━━━━━━━━━━━━━━━━━━
🌿 *20,000 SQ. FT. GRAND CLUBHOUSE & AMENITIES*
• Lavish Banquet & Party Hall
• Gym 🏋️ · Indoor Game Room · Squash Court
• Yoga Room & Meditation Room 🧘‍♀️
• Swimming Pool 🏊 · Kids Playing Area · Gazebo Seating
• Mini Theater 🍿 · Library 📚 · Creche
• Salon & Spa Centre 🧖‍♀️ · Cafeteria · Sitting Area
• Temple 🕌

━━━━━━━━━━━━━━━━━━
🚆 *LOCATION & CONNECTIVITY*
• *2 km* from Titwala Railway Station
• *10 mins walking* from proposed Guravali Railway Station
• Connected Ring Road with direct access to Kalyan, Murbad Highway, Ale Phata Road & Nashik Highway
• Upcoming JNPT–Ahmedabad Express Highway connectivity
• Samruddhi Mahamarg Express Highway 🛣️

━━━━━━━━━━━━━━━━━━
📍 *NEARBY CONVENIENCES*
• *3 mins walking* from Titwala Mahaganpati Temple
• Nearby marketplace, hospital, school & college

━━━━━━━━━━━━━━━━━━
Give your family the space, greenery, and connectivity they truly deserve at *Vedant Millenia*.
📞 *Call / WhatsApp:* +91 99308 67661
Reply to this message to enquire or book your site visit with *Mahi Real Estate* today!`,
  extractedSpecs: [
    { configuration: '1 BHK', carpetArea: '430 sq. ft.', startingPrice: '₹27.99 Lakhs onwards' },
    { configuration: '2 BHK', carpetArea: '555 – 620 sq. ft.', startingPrice: '₹38.99 Lakhs onwards' },
    { configuration: '3 BHK', carpetArea: '990 sq. ft.', startingPrice: '₹57.99 Lakhs onwards' },
  ],
  checklist: [
    { number: 1, requirement: 'Personalized greeting', status: 'included' as const, note: 'Opens with Hello [Customer Name].' },
    { number: 2, requirement: 'Company & project intro', status: 'included' as const, note: 'Introduces Mahi Real Estate, Tharwani Infrastructure, and Vedant Millenia.' },
    { number: 3, requirement: 'Key selling points with emojis', status: 'included' as const, note: 'Highlights 400+ families, 180° river/nature view, and zero-pollution setting.' },
    { number: 4, requirement: 'Location & railway connectivity', status: 'included' as const, note: 'Lists Titwala Station (2 km), proposed Guravali Station, and highways.' },
    { number: 5, requirement: '1, 2 & 3 BHK areas and prices', status: 'included' as const, note: 'Exact carpet areas and starting prices displayed clearly with tax note.' },
    { number: 6, requirement: 'Organized amenities section', status: 'included' as const, note: 'All amenities inside the 20,000 sq. ft. clubhouse listed accurately.' },
    { number: 7, requirement: 'Towers, floors & township details', status: 'included' as const, note: '22 acres, 5 towers (East & West), 25 storeys, 8 units/floor, 3 lifts, 2 staircases.' },
    { number: 8, requirement: 'Nearby landmarks & services', status: 'partial' as const, note: 'Includes Titwala Mahaganpati Temple (3 mins walk); specific school/hospital names not supplied.' },
    { number: 9, requirement: 'Emotional closing & site visit CTA', status: 'included' as const, note: 'Warm invitation to enquire or schedule a visit with Mahi Real Estate.' },
    { number: 10, requirement: 'Premium real estate tone', status: 'included' as const, note: 'Clear, professional English suited for WhatsApp buyers.' },
    { number: 11, requirement: 'WhatsApp-friendly formatting', status: 'included' as const, note: 'Uses *bold* text, horizontal dividers, bullets, and emojis.' },
    { number: 12, requirement: 'Engaging & concise length', status: 'included' as const, note: 'Well-spaced and scannable on mobile screens.' },
    { number: 13, requirement: 'Zero invented facts or claims', status: 'included' as const, note: 'No RERA numbers, offers, approvals, or unstated benefits added.' },
    { number: 14, requirement: 'Accurate specs, areas & prices', status: 'included' as const, note: 'Every figure matches the provided raw project text verbatim.' },
  ],
  omittedFacts: [
    'MahaRERA registration number (not provided in source text)',
    'Possession timeline / ready-to-move phase dates',
    'Specific names of nearby hospitals, schools, colleges, and markets',
    'Mahi Real Estate executive name or office address',
    '3 BHK units-per-floor allocation (only 1 BHK and 2 BHK counts were stated)',
  ],
};
