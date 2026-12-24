'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Automatically turns every standard CRM data table into a zero-horizontal-scroll
 * responsive 2-column card layout on mobile/tablet and fixed non-scrolling table on desktop.
 * Skips printable documents (#printable-document / .printable-document) and tables opted out
 * via [data-keep-table] (such as bespoke dual-view tables or calendar grids).
 */
function enhanceTables() {
  if (typeof document === 'undefined') return;
  const tables = document.querySelectorAll<HTMLTableElement>('table');

  tables.forEach((table) => {
    if (
      table.hasAttribute('data-keep-table') ||
      table.closest('#printable-document, .printable-document, [data-keep-table]')
    ) {
      return;
    }

    const headerCells = table.querySelectorAll<HTMLTableCellElement>('thead tr:first-child th');
    if (headerCells.length < 2) return;

    const labels = Array.from(headerCells).map((th) =>
      (th.textContent || '').replace(/\s+/g, ' ').trim()
    );

    table.classList.add('nl-auto-table');

    const parent = table.parentElement;
    if (parent && parent.classList.contains('overflow-x-auto')) {
      parent.classList.add('nl-auto-table-wrap');
    }

    const rows = table.querySelectorAll<HTMLTableRowElement>('tbody > tr');
    rows.forEach((tr) => {
      const cells = Array.from(tr.children).filter(
        (el): el is HTMLTableCellElement => el.tagName === 'TD'
      );
      if (cells.length === 1 && cells[0].hasAttribute('colspan')) {
        cells[0].removeAttribute('data-label');
        cells[0].setAttribute('data-full-row', 'true');
        return;
      }

      cells.forEach((td, idx) => {
        const label = labels[idx] || '';
        if (label && td.getAttribute('data-label') !== label) {
          td.setAttribute('data-label', label);
        }
        const isLast = idx === cells.length - 1;
        const lowerLabel = label.toLowerCase();
        const hasInteractive = Boolean(td.querySelector('button, a'));
        if (
          isLast &&
          cells.length >= 3 &&
          (lowerLabel.includes('action') || lowerLabel.includes('communication') || lowerLabel === '' || hasInteractive)
        ) {
          td.setAttribute('data-actions', 'true');
        }
      });
    });
  });
}

export default function ResponsiveTableEnhancer() {
  const pathname = usePathname();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(enhanceTables, 60);
    };

    enhanceTables();

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
