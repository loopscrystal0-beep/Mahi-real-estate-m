import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  BookmarkPlus,
  Check,
  ImagePlus,
  Maximize2,
} from 'lucide-react';
import {
  EmojiStyle,
  GeneratedResult,
  LengthMode,
  PropertyPhoto,
  SavedDraft,
  StyleTemplate,
} from './types';
import {
  DEFAULT_STYLE_TEMPLATES,
  MAHI_LOGO_IMAGE,
  MAHI_PHONE_DISPLAY,
  PROJECT_PHOTOS,
  VEDANT_MILLENIA_RAW_DETAILS,
  VEDANT_MILLENIA_RESULT,
} from './constants';
import {
  loadCustomTemplates,
  loadSavedDrafts,
  persistCustomTemplates,
  persistSavedDrafts,
} from './utils/whatsappFormat';
import { Sidebar, SidebarTab } from './components/Sidebar';
import { WhatsAppPreview } from './components/WhatsAppPreview';
import { AccuracyPanel } from './components/AccuracyPanel';
import { PhotoLightbox } from './components/PhotoLightbox';
import { WhatsAppContactSection } from './components/WhatsAppContactSection';

type OutputTab = 'preview' | 'edit' | 'accuracy';

const QUICK_REFINEMENTS = [
  { label: 'Shorten for follow-up', instruction: 'Make the message noticeably shorter and punchier for a quick WhatsApp follow-up while preserving all exact prices, carpet areas, and location facts.' },
  { label: 'Stronger closing CTA', instruction: 'Elevate the closing section with a warmer, more persuasive site visit invitation without inventing any offers, urgency deadlines, or discounts.' },
  { label: 'More formal tone', instruction: 'Refine the tone to be slightly more formal and executive-level, suitable for HNI buyers, keeping all facts verbatim.' },
  { label: 'Reduce emojis', instruction: 'Tone down the emoji usage to a restrained, refined set strictly for major section headers while keeping bold formatting and separators intact.' },
];

export default function App() {
  // Sidebar & persistence
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('drafts');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadSavedDrafts());
  const [customTemplates, setCustomTemplates] = useState<StyleTemplate[]>(() =>
    loadCustomTemplates()
  );
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);

  // Composer fields
  const [rawDetails, setRawDetails] = useState(VEDANT_MILLENIA_RAW_DETAILS);
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('Mahi Real Estate');
  const [executiveName, setExecutiveName] = useState('');
  const [executivePhone, setExecutivePhone] = useState(MAHI_PHONE_DISPLAY);
  const [lengthMode, setLengthMode] = useState<LengthMode>('balanced');
  const [emojiStyle, setEmojiStyle] = useState<EmojiStyle>('classic');
  const [sampleStyle, setSampleStyle] = useState(
    DEFAULT_STYLE_TEMPLATES[0].sampleText
  );
  const [activeStyleLabel, setActiveStyleLabel] = useState(
    DEFAULT_STYLE_TEMPLATES[0].name
  );
  const [styleExpanded, setStyleExpanded] = useState(false);
  const [personalizeExpanded, setPersonalizeExpanded] = useState(false);

  // Output & interaction states
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');
  const [result, setResult] = useState<GeneratedResult | null>(
    VEDANT_MILLENIA_RESULT
  );
  const [editableMessage, setEditableMessage] = useState(
    VEDANT_MILLENIA_RESULT.message
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [refineInput, setRefineInput] = useState('');
  const [refineSummary, setRefineSummary] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [savedStyleNotice, setSavedStyleNotice] = useState(false);

  // Project photos gallery & lightbox
  const [photos, setPhotos] = useState<PropertyPhoto[]>(PROJECT_PHOTOS);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>(
    PROJECT_PHOTOS.map((p) => p.id)
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedPhotos = useMemo(
    () => photos.filter((p) => selectedPhotoIds.includes(p.id)),
    [photos, selectedPhotoIds]
  );

  const allTemplates = useMemo(
    () => [...customTemplates, ...DEFAULT_STYLE_TEMPLATES],
    [customTemplates]
  );

  useEffect(() => {
    persistSavedDrafts(drafts);
  }, [drafts]);

  useEffect(() => {
    persistCustomTemplates(customTemplates);
  }, [customTemplates]);

  const handleResetBrief = () => {
    setActiveDraftId(null);
    setRawDetails(VEDANT_MILLENIA_RAW_DETAILS);
    setCustomerName('');
    setCompanyName('Mahi Real Estate');
    setExecutiveName('');
    setExecutivePhone(MAHI_PHONE_DISPLAY);
    setResult(VEDANT_MILLENIA_RESULT);
    setEditableMessage(VEDANT_MILLENIA_RESULT.message);
    setRefineSummary(null);
    setErrorMsg(null);
    setOutputTab('preview');
    setDraftSaved(false);
  };

  const handleTogglePhoto = (id: string) => {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setDraftSaved(false);
  };

  const handleAddLocalPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const newId = `photo-upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        const newPhoto: PropertyPhoto = {
          id: newId,
          src: reader.result,
          title: cleanTitle || 'Uploaded Photo',
          caption: 'Custom uploaded property photo',
          isCustom: true,
        };
        setPhotos((prev) => [...prev, newPhoto]);
        setSelectedPhotoIds((prev) => [...prev, newId]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleOpenLightboxById = (photoId: string) => {
    const idx = photos.findIndex((p) => p.id === photoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const handleApplyTemplate = (template: StyleTemplate) => {
    setSampleStyle(template.sampleText);
    setActiveStyleLabel(template.name);
    setStyleExpanded(false);
  };

  const handleSaveCustomTemplate = (name: string, sampleText: string) => {
    const newTemplate: StyleTemplate = {
      id: `custom-${Date.now()}`,
      name,
      description: 'Saved reference layout for matching format, separators, and tone.',
      sampleText,
      isBuiltIn: false,
    };
    setCustomTemplates((prev) => [newTemplate, ...prev]);
    setSampleStyle(sampleText);
    setActiveStyleLabel(name);
    setSavedStyleNotice(true);
    setTimeout(() => setSavedStyleNotice(false), 2200);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSelectDraft = (draft: SavedDraft) => {
    setActiveDraftId(draft.id);
    setRawDetails(draft.rawDetails);
    setCustomerName(draft.customerName);
    setCompanyName(draft.companyName);
    setExecutiveName(draft.executiveName);
    setExecutivePhone(draft.executivePhone);
    setLengthMode(draft.lengthMode);
    setEmojiStyle(draft.emojiStyle);
    setSampleStyle(draft.sampleStyle);
    const matchedTemplate = allTemplates.find(
      (t) => t.sampleText.trim() === draft.sampleStyle.trim()
    );
    setActiveStyleLabel(matchedTemplate ? matchedTemplate.name : 'Custom Sample Style');
    setResult(draft.result);
    setEditableMessage(draft.result.message);
    if (Array.isArray(draft.selectedPhotoIds)) {
      const validIds = draft.selectedPhotoIds.filter((id) =>
        photos.some((p) => p.id === id)
      );
      setSelectedPhotoIds(validIds);
    }
    setRefineSummary(null);
    setErrorMsg(null);
    setOutputTab('preview');
    setDraftSaved(true);
  };

  const handleDeleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    if (activeDraftId === id) {
      setActiveDraftId(null);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!rawDetails.trim()) {
      setErrorMsg('Please paste your raw property project details first.');
      return;
    }

    setErrorMsg(null);
    setRefineSummary(null);
    setDraftSaved(false);
    setIsGenerating(true);
    setOutputTab('preview');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawDetails,
          sampleStyle,
          customerName,
          companyName,
          executiveName,
          executivePhone,
          lengthMode,
          emojiStyle,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate promotional message.');
      }

      const generated = data as GeneratedResult;
      setResult(generated);
      setEditableMessage(generated.message || '');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach the server. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!editableMessage.trim() || !instruction.trim() || isRefining) return;

    setErrorMsg(null);
    setRefineSummary(null);
    setIsRefining(true);
    setDraftSaved(false);

    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentMessage: editableMessage,
          rawDetails,
          instruction,
          sampleStyle,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not refine the message.');
      }

      if (typeof data?.message === 'string' && data.message.trim()) {
        setEditableMessage(data.message);
        setResult((prev) =>
          prev ? { ...prev, message: data.message } : prev
        );
        setRefineSummary(data.summary || 'Updated draft while keeping all project facts unchanged.');
        setRefineInput('');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to refine the message. Please try again.'
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleCopy = async () => {
    if (!editableMessage.trim()) return;
    try {
      await navigator.clipboard.writeText(editableMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = editableMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleSaveDraft = () => {
    if (!result || !editableMessage.trim()) return;

    const updatedResult: GeneratedResult = {
      ...result,
      message: editableMessage,
    };

    const id = activeDraftId || `draft-${Date.now()}`;
    const saved: SavedDraft = {
      id,
      projectTitle: updatedResult.projectTitle || 'Untitled Project',
      customerName,
      companyName,
      executiveName,
      executivePhone,
      rawDetails,
      sampleStyle,
      lengthMode,
      emojiStyle,
      result: updatedResult,
      selectedPhotoIds,
      updatedAt: new Date().toISOString(),
    };

    setDrafts((prev) => {
      const exists = prev.some((d) => d.id === id);
      if (exists) {
        return prev.map((d) => (d.id === id ? saved : d));
      }
      return [saved, ...prev];
    });
    setActiveDraftId(id);
    setDraftSaved(true);
    setSidebarTab('drafts');
  };

  const handleNavJump = (tab: SidebarTab | 'studio') => {
    if (tab === 'studio') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSidebarTab(tab);
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#121C22] flex flex-col">
      {/* Top Bar Contract: Brand | Nav Links | 1 Primary Action */}
      <header className="sticky top-0 z-40 h-[60px] bg-[#121C22] border-b border-[#D4A22C]/35 px-4 sm:px-6 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open drafts and style library"
            className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavJump('studio');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#121C22] ring-1 ring-[#D4A22C]/40 shrink-0">
              <img
                src={MAHI_LOGO_IMAGE}
                alt="Mahi Real Estate logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.28]"
              />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Mahi Real Estate
            </span>
          </a>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => handleNavJump('studio')}
            className="hover:text-[#EAB949] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Studio
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('drafts')}
            className="hover:text-[#EAB949] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Drafts
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('styles')}
            className="hover:text-[#EAB949] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Styles
          </button>
          <button
            type="button"
            onClick={() => handleNavJump('rules')}
            className="hover:text-[#EAB949] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            14 Rules
          </button>
          <a
            href="#whatsapp-contact"
            className="hover:text-[#EAB949] transition-colors whitespace-nowrap shrink-0"
          >
            WhatsApp
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleResetBrief}
            className="px-4 py-2 text-xs font-semibold text-[#121C22] bg-[#D4A22C] hover:bg-[#C39220] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB949]/60"
          >
            New Brief
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 min-h-0">
        <Sidebar
          activeTab={sidebarTab}
          onTabChange={setSidebarTab}
          drafts={drafts}
          activeDraftId={activeDraftId}
          onSelectDraft={handleSelectDraft}
          onDeleteDraft={handleDeleteDraft}
          templates={allTemplates}
          activeSampleStyle={sampleStyle}
          onApplyTemplate={handleApplyTemplate}
          onSaveCustomTemplate={handleSaveCustomTemplate}
          onDeleteCustomTemplate={handleDeleteCustomTemplate}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main id="studio" className="flex-1 min-w-0">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {/* Editorial Intro Row */}
            <div className="mb-6 sm:mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900 text-balance">
                  Mahi Real Estate
                </h1>
                <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Vedant Millenia by Tharwani Infrastructure — ready-to-share photos, verified pricing, and direct WhatsApp enquiries.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap shrink-0">
                <span>14-point sales format</span>
                <span aria-hidden="true">·</span>
                <span>Strict fact fidelity</span>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{errorMsg}</div>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="text-red-700 hover:underline font-medium whitespace-nowrap shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Two-Column Studio Split */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-7 items-start">
              {/* LEFT: Raw Project Composer */}
              <form
                onSubmit={handleGenerate}
                className="xl:col-span-6 bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
              >
                {/* Project Photos Selector */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        Project Photos
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        {selectedPhotoIds.length} of {photos.length} selected for WhatsApp preview
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAddLocalPhotos}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 py-1.5 px-2.5 text-xs font-medium text-[#8A6110] bg-[#D4A22C]/10 hover:bg-[#D4A22C]/20 border border-[#D4A22C]/35 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Add Photo
                    </button>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {photos.map((photo) => {
                      const isSelected = selectedPhotoIds.includes(photo.id);
                      return (
                        <div
                          key={photo.id}
                          className={`group relative rounded-lg overflow-hidden border transition-all bg-slate-100 ${
                            isSelected
                              ? 'border-[#C59326] ring-1 ring-[#C59326]/35'
                              : 'border-slate-200 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleTogglePhoto(photo.id)}
                            aria-pressed={isSelected}
                            aria-label={`${isSelected ? 'Remove' : 'Include'} ${photo.title}`}
                            className="block w-full text-left"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden">
                              <img
                                src={photo.src}
                                alt={photo.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="px-2 py-1.5 bg-white border-t border-slate-100">
                              <div className="text-[11px] font-medium text-slate-800 truncate">
                                {photo.title}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePhoto(photo.id)}
                            aria-label={`${isSelected ? 'Selected' : 'Not selected'}`}
                            className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-[#D4A22C] text-[#121C22]'
                                : 'bg-white/90 text-slate-500 border border-slate-300'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenLightboxById(photo.id)}
                            aria-label={`View ${photo.title} larger`}
                            className="absolute top-1.5 right-1.5 p-1 rounded-md bg-slate-950/50 hover:bg-slate-950/75 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                          >
                            <Maximize2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Expandable Style Reference (for pasting VENUS HEIGHTS sample!) */}
                <div className="border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setStyleExpanded((v) => !v)}
                    className="w-full flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">
                        Reference Sample Message
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        Using: {activeStyleLabel} — click to paste your Venus Heights sample
                      </div>
                    </div>
                    {styleExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
                    )}
                  </button>

                  {styleExpanded && (
                    <div className="mt-3 space-y-2.5">
                      <textarea
                        value={sampleStyle}
                        onChange={(e) => {
                          setSampleStyle(e.target.value);
                          setActiveStyleLabel('Custom Reference');
                        }}
                        placeholder="Paste your exact VENUS HEIGHTS WhatsApp sample message here. It mirrors the formatting, section flow, separators, and tone without copying its facts."
                        rows={7}
                        className="w-full px-3 py-2.5 text-xs font-mono leading-relaxed bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 resize-y focus:outline-none focus:bg-white focus:border-[#C59326]"
                      />
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500">
                          Only structure & tone are mirrored; zero sample facts are copied.
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveCustomTemplate(
                              activeStyleLabel === 'Custom Reference'
                                ? `Saved Sample ${customTemplates.length + 1}`
                                : activeStyleLabel,
                              sampleStyle
                            )
                          }
                          disabled={!sampleStyle.trim()}
                          className="inline-flex items-center gap-1 text-[#8A6110] hover:underline font-medium disabled:opacity-40 whitespace-nowrap shrink-0"
                        >
                          {savedStyleNotice ? (
                            <>
                              <Check className="w-3 h-3" />
                              Saved to Styles
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="w-3 h-3" />
                              Save to Styles
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expandable Buyer & Agency Personalization */}
                <div className="border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setPersonalizeExpanded((v) => !v)}
                    className="w-full flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">
                        Greeting & Signature Overrides
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {customerName.trim()
                          ? `Hello ${customerName.trim()}`
                          : 'Hello [Customer Name]'}
                        {companyName.trim() ? ` · ${companyName.trim()}` : ''}
                      </div>
                    </div>
                    {personalizeExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-700 shrink-0" />
                    )}
                  </button>

                  {personalizeExpanded && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="customer-name"
                          className="block text-[11px] font-medium text-slate-600 mb-1"
                        >
                          Customer Name
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="[Customer Name]"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#C59326]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="company-name"
                          className="block text-[11px] font-medium text-slate-600 mb-1"
                        >
                          Real Estate Company (optional)
                        </label>
                        <input
                          id="company-name"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Mahi Real Estate"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#C59326]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="exec-name"
                          className="block text-[11px] font-medium text-slate-600 mb-1"
                        >
                          Sales Executive Name (optional)
                        </label>
                        <input
                          id="exec-name"
                          type="text"
                          value={executiveName}
                          onChange={(e) => setExecutiveName(e.target.value)}
                          placeholder="Add signature name"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#C59326]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="exec-phone"
                          className="block text-[11px] font-medium text-slate-600 mb-1"
                        >
                          Contact Phone (optional)
                        </label>
                        <input
                          id="exec-phone"
                          type="tel"
                          value={executivePhone}
                          onChange={(e) => setExecutivePhone(e.target.value)}
                          placeholder="+91 ..."
                          className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#C59326]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Length & Emoji Controls */}
                <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-medium text-slate-600 block">
                      Message Length
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['compact', 'balanced', 'detailed'] as LengthMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setLengthMode(mode)}
                          className={`flex-1 py-1.5 px-2 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            lengthMode === mode
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-medium text-slate-600 block">
                      Emoji Style
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(['minimal', 'classic', 'expressive'] as EmojiStyle[]).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setEmojiStyle(style)}
                          className={`flex-1 py-1.5 px-2 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap shrink-0 ${
                            emojiStyle === style
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Generate CTA */}
                <div className="pt-1 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium text-white bg-[#121C22] hover:bg-[#1D2B34] disabled:opacity-65 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating Message...
                      </>
                    ) : (
                      <>
                        Generate WhatsApp Message
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  {result && !isGenerating && (
                    <button
                      type="button"
                      onClick={() => handleGenerate()}
                      title="Regenerate from brief"
                      aria-label="Regenerate from brief"
                      className="p-3 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>

              {/* RIGHT: Preview, Edit & Accuracy Check */}
              <div className="xl:col-span-6 space-y-4">
                {/* Output View Switcher */}
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
                    {(
                      [
                        { id: 'preview', label: 'Preview' },
                        { id: 'edit', label: 'Edit Text' },
                        { id: 'accuracy', label: 'Accuracy Check' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOutputTab(tab.id)}
                        disabled={tab.id !== 'preview' && !result}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                          outputTab === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {result && (
                    <span className="text-xs text-slate-500 truncate hidden sm:inline">
                      {result.projectTitle}
                    </span>
                  )}
                </div>

                {/* Output Body */}
                {outputTab === 'preview' && (
                  <WhatsAppPreview
                    message={editableMessage}
                    customerName={customerName}
                    projectTitle={result?.projectTitle || ''}
                    isGenerating={isGenerating}
                    onCopy={handleCopy}
                    copied={copied}
                    onSaveDraft={handleSaveDraft}
                    draftSaved={draftSaved}
                    galleryPhotos={photos}
                    selectedPhotos={selectedPhotos}
                    onOpenLightbox={handleOpenLightboxById}
                  />
                )}

                {outputTab === 'edit' && result && (
                  <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="editable-markup"
                        className="text-xs font-semibold text-slate-900"
                      >
                        Direct WhatsApp Markup Editor
                      </label>
                      <span className="text-[11px] text-slate-500 font-mono">
                        *bold* · _italic_ · ~strike~
                      </span>
                    </div>
                    <textarea
                      id="editable-markup"
                      value={editableMessage}
                      onChange={(e) => {
                        setEditableMessage(e.target.value);
                        setDraftSaved(false);
                      }}
                      rows={18}
                      className="w-full px-3.5 py-3 text-[13px] font-mono leading-relaxed bg-slate-50 border border-slate-200 rounded-lg text-slate-900 resize-y focus:outline-none focus:bg-white focus:border-[#C59326]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {editableMessage.length} characters
                      </span>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 py-2 px-4 text-xs font-medium text-white bg-[#121C22] hover:bg-[#1D2B34] rounded-lg transition-colors whitespace-nowrap"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : null}
                        {copied ? 'Copied' : 'Copy Edited Text'}
                      </button>
                    </div>
                  </div>
                )}

                {outputTab === 'accuracy' && result && (
                  <AccuracyPanel
                    extractedSpecs={result.extractedSpecs}
                    checklist={result.checklist}
                    omittedFacts={result.omittedFacts}
                  />
                )}

                {/* Quick Refinement Controls (when draft exists) */}
                {result && !isGenerating && outputTab !== 'accuracy' && (
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        Refine Draft
                      </span>
                      {refineSummary && (
                        <span className="text-[11px] text-[#8A6110] truncate">
                          {refineSummary}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_REFINEMENTS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          disabled={isRefining}
                          onClick={() => handleRefine(item.instruction)}
                          className="py-1.5 px-2.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleRefine(refineInput);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={refineInput}
                        onChange={(e) => setRefineInput(e.target.value)}
                        placeholder="Request an edit (e.g. highlight 2 BHK first, remove banquet line)..."
                        aria-label="Custom refinement instruction"
                        disabled={isRefining}
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#C59326]"
                      />
                      <button
                        type="submit"
                        disabled={isRefining || !refineInput.trim()}
                        className="py-2 px-3.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                      >
                        {isRefining ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : null}
                        Apply
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>

            <WhatsAppContactSection
              projectTitle={result?.projectTitle || 'Vedant Millenia — Titwala'}
            />
          </div>
        </main>
      </div>

      <PhotoLightbox
        photos={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
