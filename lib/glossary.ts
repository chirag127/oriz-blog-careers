// Build-time glossary. The first use of each term in a post becomes a popover (native Popover API,
// no JavaScript). Definitions are general and plain; posts carry the detail and sources.

export interface GlossaryTerm {
  readonly id: string;
  readonly term: string;
  /** Exact spellings to match, case-sensitive, as whole words. */
  readonly match: readonly string[];
  readonly definition: string;
}

export const GLOSSARY: readonly GlossaryTerm[] = [
  {
    id: 'ctc',
    term: 'CTC',
    match: ['CTC'],
    definition:
      'Cost to company: everything an employer spends on you in a year, including parts you never receive as monthly cash.',
  },
  {
    id: 'epf',
    term: 'EPF',
    match: ['EPF'],
    definition:
      'Employees Provident Fund: a retirement savings account run by EPFO. You and your employer each pay a share of your pay into it.',
  },
  {
    id: 'uan',
    term: 'UAN',
    match: ['UAN'],
    definition: 'Universal Account Number: your single EPF number that stays with you across employers.',
  },
  {
    id: 'vpf',
    term: 'VPF',
    match: ['VPF'],
    definition: 'Voluntary Provident Fund: extra contributions you choose to put into your EPF account.',
  },
  {
    id: 'nps',
    term: 'NPS',
    match: ['NPS'],
    definition: 'National Pension System: a market-linked pension scheme regulated by PFRDA.',
  },
  {
    id: 'tds',
    term: 'TDS',
    match: ['TDS'],
    definition: 'Tax deducted at source: income tax your employer or payer cuts and deposits for you.',
  },
  {
    id: 'hra',
    term: 'HRA',
    match: ['HRA'],
    definition:
      'House rent allowance: a salary allowance for rent. Part of it can be tax-free under the old regime.',
  },
  {
    id: 'gratuity',
    term: 'Gratuity',
    match: ['gratuity', 'Gratuity'],
    definition:
      'A lump sum paid when you leave after qualifying service, based on your last wages and years worked.',
  },
  {
    id: 'form-130',
    term: 'Form 130',
    match: ['Form 130'],
    definition: 'The yearly salary TDS certificate under the Income-tax Act 2025. It replaces Form 16.',
  },
  {
    id: 'labour-codes',
    term: 'Labour Codes',
    match: ['Labour Codes'],
    definition:
      'The four codes on wages, industrial relations, social security and workplace safety that replaced 29 older labour laws.',
  },
  {
    id: 'esop',
    term: 'ESOP',
    match: ['ESOP', 'ESOPs'],
    definition: 'Employee stock option plan: the right to buy company shares later at a fixed price.',
  },
  {
    id: 'rsu',
    term: 'RSU',
    match: ['RSU', 'RSUs'],
    definition: 'Restricted stock units: shares granted to you that become yours when they vest.',
  },
  {
    id: 'espp',
    term: 'ESPP',
    match: ['ESPP'],
    definition: 'Employee stock purchase plan: buying company shares from salary, often at a discount.',
  },
  {
    id: 'gcc',
    term: 'GCC',
    match: ['GCC', 'GCCs'],
    definition:
      'Global capability centre: an in-house tech or operations centre that a foreign company runs in India.',
  },
  {
    id: 'pip',
    term: 'PIP',
    match: ['PIP', 'PIPs'],
    definition:
      'Performance improvement plan: a written plan with targets and a deadline, often before a termination.',
  },
  {
    id: 'posh',
    term: 'POSH Act',
    match: ['POSH Act'],
    definition:
      'The Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013, which requires an internal committee.',
  },
  {
    id: 'icc',
    term: 'ICC',
    match: ['ICC'],
    definition:
      'Internal Committee (often called ICC): the body that hears sexual harassment complaints at work.',
  },
  {
    id: 'lut',
    term: 'LUT',
    match: ['LUT'],
    definition:
      'Letter of Undertaking: a yearly GST filing that lets you bill export services without paying IGST.',
  },
  {
    id: 'bgv',
    term: 'BGV',
    match: ['BGV'],
    definition:
      'Background verification: checks a new employer runs on your past jobs, education and identity.',
  },
];
