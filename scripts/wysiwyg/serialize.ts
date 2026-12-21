import type {AboutData} from '../../app/lib/wysiwyg/types';

function quote(value: string): string {
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
  return `'${escaped}'`;
}

export function validateAboutData(data: AboutData): string | null {
  if (!data || typeof data !== 'object') return 'Invalid about payload.';
  if (typeof data.legalName !== 'string' || !data.legalName.trim()) {
    return 'Name cannot be empty.';
  }
  if (!Array.isArray(data.intro) || data.intro.filter((p) => p.trim()).length === 0) {
    return 'At least one intro paragraph is required.';
  }
  if (!data.focus?.heading?.trim()) return 'Focus section heading cannot be empty.';
  if (!data.principles?.heading?.trim()) return 'Principles section heading cannot be empty.';
  if (!data.commissions?.heading?.trim()) return 'Work & licensing heading cannot be empty.';
  return null;
}

export function serializeAboutFile(data: AboutData): string {
  const portraitSrc = data.portrait.src?.trim() ? quote(data.portrait.src.trim()) : 'null';
  const intro = data.intro.map((p) => p.trim()).filter(Boolean);
  const focusItems = data.focus.items.filter((i) => i.label.trim() || i.text.trim());
  const principleItems = data.principles.items.filter((i) => i.label.trim() || i.text.trim());

  const lines: string[] = [
    '/**',
    " * About page content: Nicholas Bowen's engineering work, technical focus areas,",
    ' * and contact links.',
    ' */',
    '',
    'export interface AboutItem {',
    '  label: string;',
    '  text: string;',
    '}',
    '',
    'export const ABOUT = {',
    `  title: ${quote(data.title || 'ABOUT')},`,
    '',
    '  portrait: {',
    '    /** `null` omits the portrait slot so layout collapses to a single column. */',
    `    src: ${portraitSrc} as string | null,`,
    `    alt: ${quote(data.portrait.alt || data.legalName)},`,
    `    width: ${Number.isFinite(data.portrait.width) ? data.portrait.width : 760},`,
    `    height: ${Number.isFinite(data.portrait.height) ? data.portrait.height : 952},`,
    '  },',
    '',
    `  legalName: ${quote(data.legalName.trim())},`,
    '',
    '  intro: [',
    ...intro.map((paragraph) => `    ${quote(paragraph)},`),
    '  ],',
    '',
    '  focus: {',
    `    heading: ${quote(data.focus.heading.trim())},`,
    '    items: [',
    ...focusItems.flatMap((item) => [
      '      {',
      `        label: ${quote(item.label.trim())},`,
      `        text: ${quote(item.text.trim())},`,
      '      },',
    ]),
    '    ] satisfies readonly AboutItem[],',
    '  },',
    '',
    '  principles: {',
    `    heading: ${quote(data.principles.heading.trim())},`,
    '    items: [',
    ...principleItems.flatMap((item) => [
      '      {',
      `        label: ${quote(item.label.trim())},`,
      `        text: ${quote(item.text.trim())},`,
      '      },',
    ]),
    '    ] satisfies readonly AboutItem[],',
    '  },',
    '',
    '  commissions: {',
    `    heading: ${quote(data.commissions.heading.trim())},`,
    `    lead: ${quote(data.commissions.lead.trim())},`,
    `    linkLabel: ${quote(data.commissions.linkLabel.trim() || 'here')},`,
    `    trail: ${quote(data.commissions.trail.trim())},`,
    '  },',
    '',
    `  instagramLabel: ${quote(data.instagramLabel || 'Instagram')},`,
    '};',
    '',
  ];

  return lines.join('\n');
}
