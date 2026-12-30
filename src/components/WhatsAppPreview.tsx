import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Copy,
  ExternalLink,
  Save,
  Building2,
  Send,
  Maximize2,
} from 'lucide-react';
import { PropertyPhoto } from '../types';
import { MAHI_LOGO_IMAGE } from '../constants';
import { buildWhatsAppHref, renderWhatsAppMessage } from '../utils/whatsappFormat';

interface WhatsAppPreviewProps {
  message: string;
  customerName: string;
  projectTitle: string;
  isGenerating: boolean;
  onCopy: () => void;
  copied: boolean;
  onSaveDraft: () => void;
  draftSaved: boolean;
  galleryPhotos: PropertyPhoto[];
  selectedPhotos: PropertyPhoto[];
  onOpenLightbox: (photoId: string) => void;
}

export function WhatsAppPreview({
  message,
  customerName,
  projectTitle,
  isGenerating,
  onCopy,
  copied,
  onSaveDraft,
  draftSaved,
  galleryPhotos,
  selectedPhotos,
  onOpenLightbox,
}: WhatsAppPreviewProps) {
  const [recipientPhone, setRecipientPhone] = useState('');
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const timeString = useMemo(() => {
    try {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '10:30';
    }
  }, [message]);

  const charCount = message.length;
  const wordCount = message.trim() ? message.trim().split(/\s+/).length : 0;
  const displayRecipient = customerName.trim() || 'Property Buyer';
  const waHref = buildWhatsAppHref(message, recipientPhone);

  const safeHeroIndex = galleryPhotos[heroIndex] ? heroIndex : 0;
  const activeHero = galleryPhotos[safeHeroIndex];

  const markFailed = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  if (isGenerating) {
    return (
      <div className="whatsapp-wallpaper rounded-xl border border-slate-200 overflow-hidden p-5 sm:p-6 min-h-[460px] flex flex-col justify-between">
        <div className="max-w-[92%] bg-[#D9FDD3] rounded-lg rounded-tr-none p-4 sm:p-5 whatsapp-bubble-shadow space-y-3 animate-pulse">
          {selectedPhotos.length > 0 && (
            <div className="h-36 bg-[#121C22]/10 rounded-md w-full mb-2" />
          )}
          <div className="h-3.5 bg-[#121C22]/15 rounded w-2/5" />
          <div className="h-3 bg-[#121C22]/10 rounded w-5/6" />
          <div className="h-3 bg-[#121C22]/10 rounded w-3/4" />
          <div className="my-3 border-t border-[#121C22]/12" />
          <div className="h-3 bg-[#121C22]/15 rounded w-1/2" />
          <div className="h-3 bg-[#121C22]/10 rounded w-4/5" />
          <div className="h-3 bg-[#121C22]/10 rounded w-2/3" />
        </div>
        <p className="text-xs text-[#54656F] mt-4">
          Drafting message strictly from your provided project notes...
        </p>
      </div>
    );
  }

  if (!message.trim()) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden min-h-[460px] flex flex-col">
        {/* Featured Interactive Property Hero */}
        <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-100 group">
          {activeHero && !failedIds[activeHero.id] ? (
            <img
              src={activeHero.src}
              alt={activeHero.title}
              referrerPolicy="no-referrer"
              onError={() => markFailed(activeHero.id)}
              onClick={() => onOpenLightbox(activeHero.id)}
              className="w-full h-full object-cover object-center cursor-pointer transition-transform duration-300 group-hover:scale-[1.015]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-100 via-[#E6EFEA] to-slate-200 flex items-center justify-center">
              <Building2 className="w-12 h-12 text-[#121C22]/35" strokeWidth={1.25} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />

          <div className="absolute top-3 left-3 w-12 h-12 rounded-lg overflow-hidden bg-[#121C22] ring-1 ring-white/25 shadow-md pointer-events-none">
            <img
              src={MAHI_LOGO_IMAGE}
              alt="Mahi Real Estate"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center scale-[1.28]"
            />
          </div>

          {activeHero && !failedIds[activeHero.id] && (
            <button
              type="button"
              onClick={() => onOpenLightbox(activeHero.id)}
              aria-label={`View ${activeHero.title} full screen`}
              className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/45 hover:bg-slate-950/70 text-white transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="absolute bottom-4 left-5 right-5 text-white pointer-events-none">
            <p className="text-xs text-white/80">
              {activeHero ? activeHero.title : 'Ready for WhatsApp'}
            </p>
            <h3 className="text-lg font-semibold tracking-tight text-balance mt-0.5">
              {activeHero
                ? activeHero.caption
                : 'Preview your client-ready property pitch'}
            </h3>
          </div>
        </div>

        {/* Interactive Photo Strip */}
        {galleryPhotos.length > 1 && (
          <div className="px-5 pt-4 flex items-center gap-2.5 overflow-x-auto studio-scroll">
            {galleryPhotos.map((photo, idx) => {
              const isCurrent = idx === safeHeroIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`relative w-24 h-16 rounded-lg overflow-hidden shrink-0 border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50 ${
                    isCurrent
                      ? 'border-[#C59326] ring-1 ring-[#C59326]/40 opacity-100'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  {!failedIds[photo.id] ? (
                    <img
                      src={photo.src}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      onError={() => markFailed(photo.id)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </button>
              );
            })}
            <div className="text-[11px] text-slate-500 pl-1 whitespace-nowrap">
              {galleryPhotos.length} project photos ready
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Your new property photos are loaded and ready to appear in the WhatsApp preview. Paste your project details on the left to generate a structured message strictly from your provided facts.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div>
                <div className="text-xs font-semibold text-slate-900">Mirror exact style</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste your Venus Heights message into the Style Reference box.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Attach photos</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toggle which photos display inside your WhatsApp pitch bubble.
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Copy or send direct</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Download media or launch straight into WhatsApp Web.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Authentic WhatsApp Chat Frame */}
      <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
        {/* Compact Chat Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#121C22] border-b border-[#D4A22C]/35 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-[#121C22] ring-1 ring-white/25 shrink-0">
              <img
                src={MAHI_LOGO_IMAGE}
                alt="Mahi Real Estate"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.32]"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold leading-tight truncate">
                {displayRecipient}
              </div>
              <div className="text-[11px] text-white/75 truncate">
                {projectTitle || 'Property Promotion Preview'}
              </div>
            </div>
          </div>
          <div className="text-[11px] text-white/80 tabular-nums whitespace-nowrap shrink-0">
            {wordCount} words · {charCount} chars
          </div>
        </div>

        {/* Message Wallpaper & Outgoing Bubble */}
        <div className="whatsapp-wallpaper p-4 sm:p-5 max-h-[600px] overflow-y-auto studio-scroll">
          <div className="flex justify-end">
            <div className="relative w-full max-w-[96%] sm:max-w-[92%] bg-[#D9FDD3] text-[#111B21] rounded-lg rounded-tr-none p-1.5 whatsapp-bubble-shadow">
              {/* Attached Property Photos Collage inside WhatsApp Bubble */}
              {selectedPhotos.length > 0 && (
                <div className="mb-2 rounded-md overflow-hidden bg-[#C7EAC1]">
                  {selectedPhotos.length === 1 && (
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(selectedPhotos[0].id)}
                      className="block w-full relative group"
                    >
                      <img
                        src={selectedPhotos[0].src}
                        alt={selectedPhotos[0].title}
                        referrerPolicy="no-referrer"
                        onError={() => markFailed(selectedPhotos[0].id)}
                        className="w-full h-56 object-cover"
                      />
                    </button>
                  )}

                  {selectedPhotos.length === 2 && (
                    <div className="grid grid-cols-2 gap-0.5">
                      {selectedPhotos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => onOpenLightbox(photo.id)}
                          className="block w-full h-44 overflow-hidden"
                        >
                          <img
                            src={photo.src}
                            alt={photo.title}
                            referrerPolicy="no-referrer"
                            onError={() => markFailed(photo.id)}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPhotos.length >= 3 && (
                    <div className="grid grid-cols-2 gap-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(selectedPhotos[0].id)}
                        className="col-span-2 block w-full h-48 overflow-hidden"
                      >
                        <img
                          src={selectedPhotos[0].src}
                          alt={selectedPhotos[0].title}
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(selectedPhotos[0].id)}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(selectedPhotos[1].id)}
                        className="block w-full h-32 overflow-hidden"
                      >
                        <img
                          src={selectedPhotos[1].src}
                          alt={selectedPhotos[1].title}
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(selectedPhotos[1].id)}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(selectedPhotos[2].id)}
                        className="relative block w-full h-32 overflow-hidden"
                      >
                        <img
                          src={selectedPhotos[2].src}
                          alt={selectedPhotos[2].title}
                          referrerPolicy="no-referrer"
                          onError={() => markFailed(selectedPhotos[2].id)}
                          className="w-full h-full object-cover"
                        />
                        {selectedPhotos.length > 3 && (
                          <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center text-white text-base font-semibold tabular-nums">
                            +{selectedPhotos.length - 3}
                          </div>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Message Caption Copy */}
              <div className="px-2.5 pt-1.5 pb-1.5 text-[13.5px]">
                <div className="space-y-0.5">{renderWhatsAppMessage(message)}</div>
                <div className="flex items-center justify-end gap-1 mt-2 text-[11px] text-[#667781] tabular-nums select-none">
                  <span>{timeString}</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-medium text-white bg-[#121C22] hover:bg-[#1D2B34] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#EAB949]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Message'}
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A22C]/50"
        >
          {draftSaved ? <Check className="w-3.5 h-3.5 text-[#8A6110]" /> : <Save className="w-3.5 h-3.5" />}
          {draftSaved ? 'Saved' : 'Save Draft'}
        </button>

        <button
          type="button"
          onClick={() => setShowPhoneInput((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          Send to Buyer
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 text-xs font-medium text-[#8A6110] hover:underline whitespace-nowrap shrink-0 ml-auto"
        >
          Open WhatsApp
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {showPhoneInput && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 bg-white border border-slate-200 rounded-lg">
          <input
            type="tel"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(e.target.value)}
            placeholder="Buyer WhatsApp number with country code (e.g. 919876543210)"
            aria-label="Buyer WhatsApp phone number"
            className="flex-1 px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#C59326] focus:bg-white"
          />
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-medium text-[#121C22] bg-[#D4A22C] hover:bg-[#C39220] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Launch Chat
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
