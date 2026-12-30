import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  MAHI_LOGO_IMAGE,
  MAHI_PHONE_DIGITS,
  MAHI_PHONE_DISPLAY,
  MAHI_PHONE_TEL,
} from '../constants';

interface WhatsAppContactSectionProps {
  projectTitle: string;
}

const INQUIRY_OPTIONS = [
  '1 BHK Details',
  '2 BHK Details',
  '3 BHK Details',
  'Book Site Visit',
  'Price Sheet',
];

export function WhatsAppContactSection({
  projectTitle,
}: WhatsAppContactSectionProps) {
  const [buyerName, setBuyerName] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('Book Site Visit');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const activeProject = projectTitle?.trim() || 'Vedant Millenia';

  const whatsappInquiryText = useMemo(() => {
    const greeting = buyerName.trim()
      ? `Hello Mahi Real Estate, my name is ${buyerName.trim()}.`
      : 'Hello Mahi Real Estate,';
    return `${greeting} I am interested in *${activeProject}* (${selectedTopic}). Please share the details on WhatsApp.`;
  }, [buyerName, activeProject, selectedTopic]);

  const directWhatsAppUrl = useMemo(
    () =>
      `https://wa.me/${MAHI_PHONE_DIGITS}?text=${encodeURIComponent(
        whatsappInquiryText
      )}`,
    [whatsappInquiryText]
  );

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(MAHI_PHONE_TEL);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = MAHI_PHONE_TEL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      id="whatsapp-contact"
      className="mt-8 rounded-2xl bg-[#121C22] border border-[#D4A22C]/35 text-white overflow-hidden"
    >
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Brand & Direct Contact */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#121C22] ring-1 ring-[#D4A22C]/50 shrink-0">
              <img
                src={MAHI_LOGO_IMAGE}
                alt="Mahi Real Estate"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center scale-[1.28]"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                WhatsApp & Direct Contact
              </h2>
              <p className="text-xs text-[#EAB949] mt-0.5">
                Mahi Real Estate · Site Visit & Enquiries
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
            Connect directly with Mahi Real Estate for floor plans, pricing details, or to schedule a private site visit for {activeProject}.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`tel:${MAHI_PHONE_TEL}`}
              className="inline-flex items-center gap-2 py-2.5 px-4 text-sm font-mono tabular-nums font-medium text-white bg-white/10 hover:bg-white/18 border border-white/15 rounded-lg transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#EAB949]" />
              {MAHI_PHONE_DISPLAY}
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="inline-flex items-center gap-1.5 py-2.5 px-3.5 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/12 border border-white/15 rounded-lg transition-colors whitespace-nowrap"
            >
              {copiedPhone ? (
                <Check className="w-3.5 h-3.5 text-[#EAB949]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedPhone ? 'Number Copied' : 'Copy No.'}
            </button>
          </div>
        </div>

        {/* Quick WhatsApp Message Launcher */}
        <div className="lg:col-span-6 bg-white/6 border border-white/12 rounded-xl p-5 space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="wa-inquiry-name"
              className="block text-xs font-medium text-slate-200"
            >
              Your Name (optional)
            </label>
            <input
              id="wa-inquiry-name"
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Enter buyer or customer name"
              className="w-full px-3.5 py-2.5 text-xs bg-[#0B1216] border border-white/15 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4A22C]"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-200">
              Enquiry Topic
            </span>
            <div className="flex flex-wrap gap-1.5">
              {INQUIRY_OPTIONS.map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#D4A22C] text-[#121C22]'
                        : 'bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[190px] inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-semibold text-[#121C22] bg-[#D4A22C] hover:bg-[#C39220] rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <a
              href={`tel:${MAHI_PHONE_TEL}`}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-white bg-white/10 hover:bg-white/18 border border-white/15 rounded-lg transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
