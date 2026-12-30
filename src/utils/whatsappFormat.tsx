import React from 'react';
import { SavedDraft, StyleTemplate } from '../types';

const DRAFTS_STORAGE_KEY = 'propscript_saved_drafts_v1';
const TEMPLATES_STORAGE_KEY = 'propscript_custom_templates_v1';

/**
 * Safely renders a single line of WhatsApp formatted text (*bold*, _italic_, ~strike~, `code`)
 * into React nodes without ever using dangerouslySetInnerHTML.
 */
function renderInlineWhatsApp(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches *bold*, _italic_, ~strikethrough~, or `monospace`
  const tokenRegex = /(\*[^*\n]+\*|_[^_\n]+_|~[^~\n]+~|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const inner = token.slice(1, -1);
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#111B21]">
          {renderInlineWhatsApp(inner, key)}
        </strong>
      );
    } else if (token.startsWith('_') && token.endsWith('_')) {
      nodes.push(
        <em key={key} className="italic text-[#1F2C33]">
          {renderInlineWhatsApp(inner, key)}
        </em>
      );
    } else if (token.startsWith('~') && token.endsWith('~')) {
      nodes.push(
        <del key={key} className="line-through text-[#667781]">
          {renderInlineWhatsApp(inner, key)}
        </del>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code key={key} className="font-mono text-[12.5px] bg-[#111B21]/5 px-1 py-0.5 rounded">
          {inner}
        </code>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function renderWhatsAppMessage(message: string): React.ReactNode {
  const lines = message.split('\n');
  return lines.map((line, index) => {
    const trimmed = line.trim();
    const isSeparator = /^[━─═—\-_]{6,}$/.test(trimmed);

    if (isSeparator) {
      return (
        <div
          key={`line-${index}`}
          className="my-2 border-t border-[#111B21]/12"
          aria-hidden="true"
        />
      );
    }

    if (trimmed === '') {
      return <div key={`line-${index}`} className="h-2.5" />;
    }

    return (
      <div key={`line-${index}`} className="leading-[1.48] break-words">
        {renderInlineWhatsApp(line, `l${index}`)}
      </div>
    );
  });
}

export function buildWhatsAppHref(message: string, phoneNumber?: string): string {
  const cleanedPhone = (phoneNumber || '').replace(/[^\d]/g, '');
  const encodedText = encodeURIComponent(message);
  if (cleanedPhone.length >= 8) {
    return `https://wa.me/${cleanedPhone}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    const now = Date.now();
    const diffMs = now - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function loadSavedDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedDrafts(drafts: SavedDraft[]): void {
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCustomTemplates(): StyleTemplate[] {
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistCustomTemplates(templates: StyleTemplate[]): void {
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
