export type LengthMode = 'compact' | 'balanced' | 'detailed';
export type EmojiStyle = 'minimal' | 'classic' | 'expressive';
export type ChecklistStatus = 'included' | 'not_provided' | 'partial';

export interface ChecklistItem {
  number: number;
  requirement: string;
  status: ChecklistStatus;
  note: string;
}

export interface ExtractedSpec {
  configuration: string;
  carpetArea: string;
  startingPrice: string;
}

export interface GeneratedResult {
  projectTitle: string;
  message: string;
  extractedSpecs: ExtractedSpec[];
  checklist: ChecklistItem[];
  omittedFacts: string[];
}

export interface PropertyPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  isCustom?: boolean;
}

export interface SavedDraft {
  id: string;
  projectTitle: string;
  customerName: string;
  companyName: string;
  executiveName: string;
  executivePhone: string;
  rawDetails: string;
  sampleStyle: string;
  lengthMode: LengthMode;
  emojiStyle: EmojiStyle;
  result: GeneratedResult;
  selectedPhotoIds?: string[];
  updatedAt: string;
}

export interface StyleTemplate {
  id: string;
  name: string;
  description: string;
  sampleText: string;
  isBuiltIn?: boolean;
}
