import React from 'react';
import { CheckCircle2, AlertCircle, MinusCircle } from 'lucide-react';
import { ChecklistItem, ExtractedSpec } from '../types';

interface AccuracyPanelProps {
  extractedSpecs: ExtractedSpec[];
  checklist: ChecklistItem[];
  omittedFacts: string[];
}

export function AccuracyPanel({
  extractedSpecs,
  checklist,
  omittedFacts,
}: AccuracyPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
      {/* Extracted Pricing & Area Verification Table */}
      <section className="p-5">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Extracted Configurations & Pricing
          </h3>
          <span className="text-xs text-slate-500">Matched to raw input</span>
        </div>

        {extractedSpecs.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">
            No apartment configuration pricing or carpet areas were explicitly found in the source details.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-2 pr-4">Configuration</th>
                  <th className="py-2 px-4">Carpet Area</th>
                  <th className="py-2 pl-4 text-right">Starting Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {extractedSpecs.map((spec, idx) => (
                  <tr key={`${spec.configuration}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {spec.configuration}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {spec.carpetArea}
                    </td>
                    <td className="py-2.5 pl-4 font-mono text-xs tabular-nums text-slate-900 text-right whitespace-nowrap">
                      {spec.startingPrice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Omitted Facts (Transparency against fabrication) */}
      <section className="p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-1">
          Details Left Out (Not in Source)
        </h3>
        <p className="text-xs text-slate-500 mb-3">
          These items were intentionally excluded to avoid inventing unverified claims. Confirm with the developer if you want to add them.
        </p>

        {omittedFacts.length === 0 ? (
          <p className="text-xs text-[#166534]">
            All major project details referenced by your message were present in the source notes.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs text-slate-700">
            {omittedFacts.map((fact, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-slate-400 select-none">•</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 14-Point Requirement Audit */}
      <section className="p-5">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-900">14-Point Quality Audit</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            {checklist.filter((i) => i.status === 'included').length} of {checklist.length} included
          </span>
        </div>

        <ul className="divide-y divide-slate-100">
          {checklist.map((item) => {
            const isIncluded = item.status === 'included';
            const isPartial = item.status === 'partial';
            const statusText = isIncluded
              ? 'Included'
              : isPartial
              ? 'Partial'
              : 'Not provided';

            return (
              <li key={item.number} className="py-2.5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums pt-0.5 w-5 shrink-0">
                    {String(item.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900">{item.requirement}</div>
                    {item.note && (
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        {item.note}
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 pt-0.5 ${
                    isIncluded
                      ? 'text-[#166534]'
                      : isPartial
                      ? 'text-amber-700'
                      : 'text-slate-500'
                  }`}
                >
                  {isIncluded ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isPartial ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <MinusCircle className="w-3.5 h-3.5" />
                  )}
                  {statusText}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
