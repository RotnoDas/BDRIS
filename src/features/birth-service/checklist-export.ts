import type { Locale } from '@/i18n/config';

export interface PrintableChecklistGroup {
  heading: string;
  items: { title: string; desc: string; checked: boolean }[];
}

export interface PrintableChecklistPayload {
  locale: Locale;
  portalTitle: string;
  sheetTitle: string;
  generatedLabel: string;
  conditionsHeading: string;
  conditions: { label: string; value: string }[];
  readinessLabel: string;
  readinessSummary: string;
  nextStepHeading: string;
  nextStepText: string;
  groups: PrintableChecklistGroup[];
  disclaimer: string;
  printBtnLabel: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Downloads a self-contained UTF-8 HTML printable checklist that renders crisp
 * Bengali & English typography in any browser and supports clean Save-as-PDF / Print.
 * Contains ONLY non-sensitive selected service conditions — zero personal identifiers.
 */
export function downloadPrintableChecklist(payload: PrintableChecklistPayload): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const conditionRows = payload.conditions
    .map(
      (c) =>
        `<div class="cond-item"><dt>${escapeHtml(c.label)}</dt><dd>${escapeHtml(c.value)}</dd></div>`,
    )
    .join('');

  const groupSections = payload.groups
    .filter((g) => g.items.length > 0)
    .map((group) => {
      const listItems = group.items
        .map(
          (item) =>
            `<li><span class="box">${item.checked ? '&#9745;' : '&#9744;'}</span><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.desc)}</p></div></li>`,
        )
        .join('');
      return `<section class="group"><h2>${escapeHtml(group.heading)}</h2><ul>${listItems}</ul></section>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="${payload.locale}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(payload.sheetTitle)} — BDRIS</title>
<style>
  @page { size: A4 portrait; margin: 14mm; }
  body { font-family: "Noto Sans Bengali", "SolaimanLipi", "Segoe UI", system-ui, sans-serif; color: #172b24; background: #f7f9f8; margin: 0; padding: 20px; line-height: 1.6; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #d5e2dc; border-top: 4px solid #005844; border-radius: 10px; padding: 24px 28px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 1px solid #dde7e2; padding-bottom: 14px; }
  .portal { font-size: 12px; font-weight: 700; color: #087a60; text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 4px; }
  h1 { font-size: 22px; margin: 0; color: #003f32; }
  .meta { font-size: 12px; color: #52645c; margin: 4px 0 0; }
  .print-btn { background: #005844; color: #fff; border: 0; border-radius: 6px; padding: 9px 14px; font-size: 13px; font-weight: 700; cursor: pointer; }
  .cond-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 16px 0; padding: 14px; background: #f3f8f5; border: 1px solid #d7e6df; border-radius: 8px; }
  .cond-item dt { font-size: 11px; color: #52645c; font-weight: 700; }
  .cond-item dd { margin: 2px 0 0; font-size: 14px; font-weight: 700; color: #142d25; }
  .next { background: #eaf5f0; border: 1px solid #b9d9cb; border-radius: 8px; padding: 12px 14px; margin: 14px 0; }
  .next strong { display: block; font-size: 12px; color: #005844; margin-bottom: 3px; }
  .group { margin-top: 16px; }
  .group h2 { font-size: 14px; color: #005844; border-bottom: 1px solid #dde7e2; padding-bottom: 5px; margin: 0 0 8px; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; gap: 10px; align-items: flex-start; padding: 7px 0; border-bottom: 1px dashed #e5eeea; }
  li:last-child { border-bottom: 0; }
  .box { font-size: 16px; line-height: 1.2; color: #005844; }
  li strong { display: block; font-size: 13.5px; color: #172b24; }
  li p { margin: 2px 0 0; font-size: 12px; color: #52645c; }
  .disclaimer { margin-top: 18px; padding-top: 12px; border-top: 1px solid #dde7e2; font-size: 11.5px; color: #52645c; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: 0; padding: 0; } .print-btn { display: none; } }
</style>
</head>
<body>
  <article class="sheet">
    <div class="top">
      <div>
        <p class="portal">${escapeHtml(payload.portalTitle)}</p>
        <h1>${escapeHtml(payload.sheetTitle)}</h1>
        <p class="meta">${escapeHtml(payload.generatedLabel)} · ${escapeHtml(payload.readinessLabel)}: ${escapeHtml(payload.readinessSummary)}</p>
      </div>
      <button class="print-btn" onclick="window.print()">${escapeHtml(payload.printBtnLabel)}</button>
    </div>
    <dl class="cond-grid" aria-label="${escapeHtml(payload.conditionsHeading)}">${conditionRows}</dl>
    <div class="next"><strong>${escapeHtml(payload.nextStepHeading)}</strong><span>${escapeHtml(payload.nextStepText)}</span></div>
    ${groupSections}
    <p class="disclaimer">${escapeHtml(payload.disclaimer)}</p>
  </article>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bdris-birth-checklist-${payload.locale}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
