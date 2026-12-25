/**
 * RFGeoMaps Population Atlas Commercial & Open-Data Notice (`MIT`)
 *
 * Clean licensing attribution for the Myanmar DOP 2024 Population Atlas.
 */

export const RFEX_LEGAL_SHORT_NOTICE =
  'Commercial demographic datasets are delivered under a signed Data License Agreement with full QA validation report.';

export const RFEX_LEGAL_FULL_DISCLAIMER =
  'Commercial datasets are delivered under a signed Data License Agreement with full QA validation report. Non-commercial 20 m Community Edition releases are licensed under CC BY 4.0. Third-party format names remain property of their respective owners.';

export const RFEX_LEGAL_DOMAINS_COVERED: string[] = [];

export function buildPrintableLegalFooterHtml(): string {
  return `<div style="margin-top:16px;padding:8px 0 0;border-top:1px solid #cbd5e1;font-size:10px;line-height:1.4;color:#475569;">${RFEX_LEGAL_FULL_DISCLAIMER}</div>`;
}
