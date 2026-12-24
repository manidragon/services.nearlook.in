'use client';

import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalLayoutProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full';
  children: ReactNode;
  footer?: ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  headerRight?: ReactNode;
}

const MAX_WIDTH_MAP = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  full: 'max-w-full'
};

export default function ModalLayout({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidth = '2xl',
  children,
  footer,
  onSubmit,
  headerRight
}: ModalLayoutProps) {
  if (!isOpen) return null;

  const content = (
    <div className={`bg-white rounded-2xl ${MAX_WIDTH_MAP[maxWidth] || 'max-w-2xl'} w-full border border-slate-200 shadow-2xl text-slate-900 flex flex-col max-h-[94vh] overflow-hidden animate-fadeIn relative`}>
      {/* Fixed Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-slate-200 bg-white shrink-0 z-10">
        <div className="flex items-center gap-2 min-w-0 pr-2">
          {icon && <div className="shrink-0">{icon}</div>}
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] text-slate-500 mt-0.5 truncate hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRight}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Body Container */}
      <div className="overflow-y-auto flex-1 p-3 sm:p-4 space-y-3">
        {children}
      </div>

      {/* Fixed Footer */}
      {footer && (
        <div className="flex items-center justify-end gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-slate-200 bg-slate-50/95 backdrop-blur-sm shrink-0 z-10">
          {footer}
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-1.5 sm:p-4 overflow-hidden">
      {onSubmit ? (
        <form onSubmit={onSubmit} className="flex flex-col flex-1 max-w-full items-center justify-center min-h-0">
          {content}
        </form>
      ) : (
        content
      )}
    </div>
  );
}
