'use client';

import React, { useState, useEffect } from 'react';
import { Organization } from '@/lib/types';
import { Building2, Calendar, FileText, CheckCircle2, Clock } from 'lucide-react';

interface UniversalDocumentHeaderProps {
  org?: Organization | Partial<Organization> | null;
  documentTitle: string; // e.g. "COMMERCIAL QUOTATION", "TAX INVOICE", "PAYMENT RECEIPT"
  documentNumber: string;
  documentDate?: string;
  dueDate?: string;
  validityNotice?: string;
  statusLabel?: string;
  statusType?: 'success' | 'warning' | 'info' | 'danger';
  recoveredFrom?: string;
}

export default function UniversalDocumentHeader({
  org,
  documentTitle,
  documentNumber,
  documentDate,
  dueDate,
  validityNotice,
  statusLabel,
  statusType = 'info',
  recoveredFrom
}: UniversalDocumentHeaderProps) {
  const [imgError, setImgError] = useState(false);

  const orgName = org?.name || 'Global Service Solutions';
  const orgTagline = org?.tagline || 'Universal Business & Professional Services';
  const orgTaxLabel = org?.taxLabel || 'GSTIN';
  const orgTaxId = org?.taxId || '';
  const orgPhone = org?.phone || '';
  const orgEmail = org?.email || '';
  const orgAddress = org?.address || '';
  const orgCity = org?.city || '';
  const orgState = org?.state || '';
  const orgPostal = org?.postalCode || '';
  const orgCountry = org?.country || '';
  const logoUrl = org?.logoUrl;

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const fullAddress = [orgAddress, orgCity, orgState, orgPostal, orgCountry]
    .filter(Boolean)
    .join(', ');

  const getStatusBadgeClass = () => {
    switch (statusType) {
      case 'success':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'warning':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'danger':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  return (
    <div className="border-b border-slate-200 pb-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Left: Provider Identity & Branding */}
        <div className="flex items-start gap-4">
          {logoUrl && !imgError ? (
            <div className="bg-white px-2 py-1.5 rounded-2xl border border-slate-200 print:border-slate-300 shadow-sm print:shadow-none shrink-0 h-16 min-w-[64px] max-w-[148px] flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUrl}
                alt={orgName}
                className="max-h-12 max-w-[132px] w-auto object-contain"
                onError={() => setImgError(true)}
              />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-900 text-white flex items-center justify-center font-black text-xl shadow-md shrink-0 border border-slate-700">
              {orgName.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-tight">
                {orgName}
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">{orgTagline}</p>
            {fullAddress && (
              <p className="text-[11px] text-slate-600 mt-1 max-w-md leading-relaxed">
                {fullAddress}
              </p>
            )}
            <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1 flex-wrap">
              {orgPhone && <span>Tel: <strong className="text-slate-700">{orgPhone}</strong></span>}
              {orgEmail && <span>Email: <strong className="text-slate-700">{orgEmail}</strong></span>}
              {orgTaxId && (
                <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-bold">
                  {orgTaxLabel}: {orgTaxId}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Document Classification & Metadata */}
        <div className="text-left sm:text-right shrink-0">
          <div className="inline-block">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 block sm:text-right">
              {documentTitle}
            </span>
            <div className="text-xl font-black text-slate-900 font-mono mt-0.5">
              {documentNumber}
            </div>
            {recoveredFrom && (
              <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                Recovered from {recoveredFrom}
              </div>
            )}
          </div>

          <div className="mt-2 space-y-1 text-xs text-slate-600">
            {documentDate && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date: <strong className="text-slate-900">{documentDate}</strong></span>
              </div>
            )}
            {dueDate && (
              <div className="flex items-center sm:justify-end gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Due Date: <strong className="text-slate-900">{dueDate}</strong></span>
              </div>
            )}
            {validityNotice && (
              <p className="text-[10px] text-slate-400">{validityNotice}</p>
            )}
          </div>

          {statusLabel && (
            <div className="mt-2.5">
              <span className={`inline-block px-3 py-1 rounded-full border text-[11px] font-black uppercase tracking-wider ${getStatusBadgeClass()}`}>
                {statusLabel}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
