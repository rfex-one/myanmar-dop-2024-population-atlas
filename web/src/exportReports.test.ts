import { describe, expect, it } from 'vitest';
import { buildExecutivePdfHtml, buildPresentationSlidesHtml, type ReportUnitSummary } from './exportReports';

const SAMPLE_UNIT: ReportUnitSummary = {
  level: 'State / Region',
  title: 'Mandalay',
  subtitle: 'Republic of the Union of Myanmar',
  pcode: 'MMR010',
  pop2024: 6291642,
  urbanPop: 2210000,
  ruralPop: 4081642,
  areaKm2: 30888,
  densityKm2: 203.7,
  bldg2024: 1120000,
  subUnitsCount: 28,
  confidenceNote: 'Exact DOP 2024 reconciliation (dop.gov.mm)',
  topChildren: [
    { name: 'Mahaaungmyay', code: 'MMR010004', pop: 241113, density: 16200, tag: 'Urban' }
  ]
};

describe('Myanmar DOP 2024 PDF & 16:9 Slide Exporters', () => {
  it('renders clean A4 executive PDF HTML with DOP attribution and zero internal flags', () => {
    const html = buildExecutivePdfHtml(SAMPLE_UNIT);
    expect(html).toContain('Mandalay');
    expect(html).toContain('dop.gov.mm');
    expect(html).toContain('51,316,756');
    expect(html.toLowerCase()).not.toContain('internal_override');
  });

  it('renders 3-slide 16:9 presentation deck HTML with solar and water sizing', () => {
    const html = buildPresentationSlidesHtml(SAMPLE_UNIT);
    expect(html).toContain('SLIDE 2');
    expect(html).toContain('SLIDE 3');
    expect(html).toContain('Solar Water Pumping');
    expect(html).toContain('CC BY-NC 4.0');
  });
});
