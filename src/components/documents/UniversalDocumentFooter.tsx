'use client';

import React from 'react';
import { Organization } from '@/lib/types';
import { Landmark, ShieldCheck, AlertCircle } from 'lucide-react';

interface UniversalDocumentFooterProps {
  org?: Organization | Partial<Organization> | null;
  showBankDetails?: boolean;
  showSignatures?: boolean;
  customTerms?: string;
  customNotes?: string;
  lateFeeClause?: string;
  clientName?: string;
}

export default function UniversalDocumentFooter({
  org,
  showBankDetails = true,
  showSignatures = true,
  customTerms,
  customNotes,
  lateFeeClause,
  clientName
}: UniversalDocumentFooterProps) {
  const bank = org?.bankDetails;
  const terms = customTerms !== undefined ? customTerms : (org?.termsAndConditions || 'Standard commercial terms apply. All deliverables subject to verified milestone inspection.');
  const lateFee = lateFeeClause !== undefined ? lateFeeClause : (org?.lateFeeTerms || '');
  const orgName = org?.name || 'Authorized Provider';

  const hasBankDetails = bank && (bank.accountNumber || bank.bankName || bank.upiId);

  return (
    <div className="space-y-5 pt-4 border-t border-slate-200">
      {/* Bank & Settlement Details Block */}
      {showBankDetails && hasBankDetails && (
        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px] uppercase tracking-wider mb-2">
              <Landmark className="w-3.5 h-3.5 text-blue-600" />
              <span>Official Settlement & Remittance Details</span>
            </div>
            <div className="space-y-1 text-slate-600 font-mono text-[11px]">
              {bank.accountName && (
                <div>A/C Name: <strong className="text-slate-900 font-sans">{bank.accountName}</strong></div>
              )}
              {bank.bankName && (
                <div>Bank: <strong className="text-slate-900 font-sans">{bank.bankName}</strong> {bank.branch ? `(${bank.branch})` : ''}</div>
              )}
              {bank.accountNumber && (
                <div>A/C Number: <strong className="text-slate-900 font-bold">{bank.accountNumber}</strong></div>
              )}
              {bank.ifscCode && (
                <div>IFSC / SWIFT: <strong className="text-slate-900 font-bold">{bank.ifscCode}</strong></div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            {bank.upiId && (
              <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Instant UPI / QR ID</span>
                <span className="text-xs font-mono font-bold text-emerald-700">{bank.upiId}</span>
              </div>
            )}
            {customNotes && (
              <div className="text-[11px] text-slate-500 italic mt-2">
                Note: {customNotes}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Commercial Terms & Late Fee Policy */}
      {(terms || lateFee) && (
        <div className="space-y-1.5 text-[11px] text-slate-500">
          {terms && (
            <div className="flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-700">Terms & Conditions:</strong> {terms}
              </p>
            </div>
          )}
          {lateFee && (
            <div className="flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-amber-800 leading-relaxed font-medium">
                <strong>Late Fee Policy:</strong> {lateFee}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Signature & Seal Block */}
      {showSignatures && (
        <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-slate-500">
          <div>
            <div className="h-12 border-b border-slate-300 mx-auto w-48 mb-2 flex items-end justify-center pb-1">
              {clientName && <span className="font-semibold text-slate-700 text-xs">{clientName}</span>}
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
              Client Acceptance & Authorization
            </span>
            <span className="text-[10px] text-slate-400">Date & Signature</span>
          </div>

          <div>
            <div className="h-12 border-b border-slate-300 mx-auto w-48 mb-2 flex items-end justify-center pb-1">
              <span className="font-bold text-slate-800 text-xs">For {orgName}</span>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
              Authorized Signatory & Company Seal
            </span>
            <span className="text-[10px] text-slate-400">Digitally Verified</span>
          </div>
        </div>
      )}
    </div>
  );
}
