import React, { useMemo, useState } from 'react';
import {
  FileText,
  Plus,
  Search,
  Trash2,
  X,
  Check,
  BookOpen,
} from 'lucide-react';
import { SavedDraft, StyleTemplate } from '../types';
import {
  FOURTEEN_REQUIREMENTS_LIST,
  MAHI_LOGO_IMAGE,
  MAHI_PHONE_DISPLAY,
  MAHI_PHONE_TEL,
} from '../constants';
import { formatRelativeDate } from '../utils/whatsappFormat';

export type SidebarTab = 'drafts' | 'styles' | 'rules';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  drafts: SavedDraft[];
  activeDraftId: string | null;
  onSelectDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  templates: StyleTemplate[];
  activeSampleStyle: string;
  onApplyTemplate: (template: StyleTemplate) => void;
  onSaveCustomTemplate: (name: string, sampleText: string) => void;
  onDeleteCustomTemplate: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onTabChange,
  drafts,
  activeDraftId,
  onSelectDraft,
  onDeleteDraft,
  templates,
  activeSampleStyle,
  onApplyTemplate,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [addingTemplate, setAddingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateText, setNewTemplateText] = useState('');

  const filteredDrafts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return drafts;
    return drafts.filter(
      (d) =>
        d.projectTitle.toLowerCase().includes(q) ||
        d.customerName.toLowerCase().includes(q) ||
        d.rawDetails.toLowerCase().includes(q)
    );
  }, [drafts, searchQuery]);

  const handleSaveTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim() || !newTemplateText.trim()) return;
    onSaveCustomTemplate(newTemplateName.trim(), newTemplateText.trim());
    setNewTemplateName('');
    setNewTemplateText('');
    setAddingTemplate(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90">
      {/* Mobile Drawer Close Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 lg:hidden">
        <span className="font-semibold text-sm text-slate-900">Library & Rules</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Segmented Section Switcher */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['drafts', 'styles', 'rules'] as SidebarTab[]).map((tab) => {
            const label = tab === 'drafts' ? 'Drafts' : tab === 'styles' ? 'Styles' : '14 Rules';
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto studio-scroll p-4">
        {activeTab === 'drafts' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved drafts..."
                aria-label="Search saved drafts"
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C59326] focus:bg-white transition-colors"
              />
            </div>

            {filteredDrafts.length === 0 ? (
              <div className="py-10 px-2 text-center">
                <FileText className="w-7 h-7 text-slate-300 mx-auto mb-2.5" strokeWidth={1.5} />
                <p className="text-xs font-medium text-slate-700">
                  {drafts.length === 0 ? 'No saved drafts yet' : 'No matching drafts'}
                </p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {drafts.length === 0
                    ? 'Generate a promotional message and save it here for quick reuse.'
                    : 'Try another project name or buyer keyword.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredDrafts.map((draft) => {
                  const selected = draft.id === activeDraftId;
                  return (
                    <li key={draft.id} className="group py-2.5 first:pt-0">
                      <div
                        className={`flex items-start justify-between gap-2 rounded-lg p-2 -mx-2 transition-colors ${
                          selected ? 'bg-[#D4A22C]/12' : 'hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectDraft(draft);
                            onCloseMobile();
                          }}
                          className="text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50 rounded"
                        >
                          <div className="text-[13px] font-medium text-slate-900 truncate">
                            {draft.projectTitle || 'Untitled Project'}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 tabular-nums truncate">
                            <span>{draft.customerName || '[Customer Name]'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatRelativeDate(draft.updatedAt)}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDraft(draft.id);
                          }}
                          aria-label={`Delete ${draft.projectTitle}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors opacity-80 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'styles' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 leading-relaxed">
                Save reference layouts such as your Venus Heights message to match structure and rhythm.
              </p>
            </div>

            {!addingTemplate ? (
              <button
                type="button"
                onClick={() => setAddingTemplate(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-[#8A6110] border border-[#D4A22C]/35 bg-[#D4A22C]/10 hover:bg-[#D4A22C]/20 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Sample Style
              </button>
            ) : (
              <form
                onSubmit={handleSaveTemplateSubmit}
                className="space-y-2.5 p-3 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="Style name (e.g. Venus Heights)"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#C59326]"
                  required
                />
                <textarea
                  value={newTemplateText}
                  onChange={(e) => setNewTemplateText(e.target.value)}
                  placeholder="Paste the exact WhatsApp sample message here..."
                  rows={5}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md resize-y focus:outline-none focus:border-[#C59326]"
                  required
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 px-3 text-xs font-medium text-white bg-[#121C22] hover:bg-[#1D2B34] rounded-md transition-colors whitespace-nowrap"
                  >
                    Save Style
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingTemplate(false);
                      setNewTemplateName('');
                      setNewTemplateText('');
                    }}
                    className="py-1.5 px-3 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-slate-100">
              {templates.map((tpl) => {
                const isApplied =
                  activeSampleStyle.trim() !== '' &&
                  activeSampleStyle.trim() === tpl.sampleText.trim();
                return (
                  <div key={tpl.id} className="py-3 first:pt-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-[13px] font-semibold text-slate-900">{tpl.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {tpl.description}
                        </p>
                      </div>
                      {!tpl.isBuiltIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTemplate(tpl.id)}
                          aria-label={`Delete ${tpl.name}`}
                          className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        {tpl.isBuiltIn ? 'Built-in format' : 'Custom reference'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onApplyTemplate(tpl);
                          onCloseMobile();
                        }}
                        className={`inline-flex items-center gap-1 py-1 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          isApplied
                            ? 'text-[#8A6110] bg-[#D4A22C]/15'
                            : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                        }`}
                      >
                        {isApplied && <Check className="w-3 h-3" />}
                        {isApplied ? 'Active' : 'Use Style'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500 pb-2 border-b border-slate-100">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Every generated draft follows this brief.</span>
            </div>
            <ol className="divide-y divide-slate-100">
              {FOURTEEN_REQUIREMENTS_LIST.map((item) => (
                <li key={item.number} className="py-2.5 flex items-start gap-2.5">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums pt-0.5 w-5 shrink-0">
                    {String(item.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                      {item.detail}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* Quiet Local Persistence Footer */}
      <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md overflow-hidden bg-[#121C22] shrink-0">
          <img
            src={MAHI_LOGO_IMAGE}
            alt="Mahi Real Estate"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-[1.28]"
          />
        </div>
        <div className="min-w-0 leading-tight">
          <div className="text-[11px] font-semibold text-slate-800 truncate">
            Mahi Real Estate
          </div>
          <a
            href={`tel:${MAHI_PHONE_TEL}`}
            className="text-[10.5px] font-mono tabular-nums text-[#8A6110] hover:underline truncate block mt-0.5"
          >
            {MAHI_PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rail */}
      <aside className="hidden lg:block w-[272px] shrink-0 h-[calc(100vh-60px)] sticky top-[60px]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
