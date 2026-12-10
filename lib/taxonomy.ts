// Careers hub taxonomy (blog16/taxonomy.md, 2026-12-10). Category and subcategory slugs follow that
// research exactly. Listing URLs: /blog/careers/<category>/ and /blog/careers/<category>/<subcategory>/.

export interface Category {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly subcategories: readonly string[];
}

export const HUB = {
  slug: 'careers',
  name: 'Oriz Careers',
  title: 'Jobs, careers and salaries',
  description:
    'Plain guides to Indian salaries, offers, job changes, the Labour Codes and tech careers, checked against official sources. We never publish job listings.',
} as const;

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'salary-ctc',
    title: 'Salary, CTC and payslips',
    description:
      'How CTC turns into in-hand pay, what each payslip line means, PF, gratuity, bonuses, equity and raises.',
    subcategories: [
      'ctc-breakup',
      'in-hand-salary',
      'payslip-decoded',
      'epf-and-retirement-in-ctc',
      'gratuity-and-leave-encashment',
      'bonus-and-variable-pay',
      'rsu-esop-espp',
      'appraisals-and-hikes',
    ],
  },
  {
    slug: 'offers-job-change',
    title: 'Offers, negotiation and changing jobs',
    description:
      'Reading offer letters, negotiating, notice periods and buyouts, relieving, full and final, and BGV.',
    subcategories: [
      'offer-letters',
      'salary-negotiation',
      'notice-period-and-buyout',
      'relieving-and-full-final',
      'background-verification',
      'counter-offers',
      'two-employers-one-year',
      'startup-vs-big-company-offers',
    ],
  },
  {
    slug: 'workplace-rights',
    title: 'Labour Codes, workplace rights and layoffs',
    description:
      'Your rights under the four Labour Codes: hours, leave, maternity, POSH, layoffs, PIPs and gig work.',
    subcategories: [
      'labour-codes',
      'working-hours-and-leave',
      'maternity-paternity-creche',
      'posh-and-harassment',
      'layoffs-and-severance',
      'pip-and-termination',
      'gig-and-fixed-term-workers',
    ],
  },
  {
    slug: 'job-search',
    title: 'Resumes, job search and interviews',
    description: 'Resumes, LinkedIn, ATS screening, interviews, referrals, job scams and campus hiring.',
    subcategories: [
      'resumes',
      'cover-letters-and-linkedin',
      'ats-and-ai-screening',
      'interview-prep',
      'referrals-and-outreach',
      'job-scams-and-fake-offers',
      'job-portals-compared',
      'freshers-and-campus',
    ],
  },
  {
    slug: 'tech-careers',
    title: 'Tech career tracks',
    description:
      'Levels and bands, services vs product vs GCC, tech interviews, IC vs manager and AI at work.',
    subcategories: [
      'levels-and-bands',
      'services-vs-product-vs-gcc',
      'tech-interviews',
      'ic-vs-manager',
      'ai-and-the-engineering-job',
      'certifications',
      'switching-tech-stacks',
    ],
  },
  {
    slug: 'career-growth',
    title: 'Career growth, breaks and independent work',
    description: 'Promotions, career switches, breaks, upskilling, freelancing, remote work and leadership.',
    subcategories: [
      'promotions-and-performance',
      'career-switch',
      'career-breaks-and-returns',
      'upskilling',
      'freelance-and-contracting',
      'remote-work',
      'leadership-and-management',
    ],
  },
  {
    slug: 'india-vs-world-pay',
    title: 'India vs world pay and global careers',
    description:
      'One offer in four countries, US and UK pay, foreign employers, transfers, social security and coming home.',
    subcategories: [
      'same-offer-four-countries',
      'us-pay-and-total-comp',
      'uk-and-eu-payslips',
      'working-for-a-foreign-employer-from-india',
      'employer-sponsored-transfers',
      'social-security-agreements',
      'returning-to-india',
    ],
  },
];

const LABELS: Readonly<Record<string, string>> = {
  'ctc-breakup': 'CTC breakup',
  'epf-and-retirement-in-ctc': 'EPF and retirement in CTC',
  'rsu-esop-espp': 'RSU, ESOP and ESPP',
  'relieving-and-full-final': 'Relieving and full and final',
  'background-verification': 'Background verification',
  'startup-vs-big-company-offers': 'Startup vs big company offers',
  'maternity-paternity-creche': 'Maternity, paternity and creche',
  'posh-and-harassment': 'POSH and harassment',
  'pip-and-termination': 'PIP and termination',
  'gig-and-fixed-term-workers': 'Gig and fixed-term workers',
  'cover-letters-and-linkedin': 'Cover letters and LinkedIn',
  'ats-and-ai-screening': 'ATS and AI screening',
  'services-vs-product-vs-gcc': 'Services vs product vs GCC',
  'ic-vs-manager': 'IC vs manager',
  'ai-and-the-engineering-job': 'AI and the engineering job',
  'same-offer-four-countries': 'Same offer, four countries',
  'us-pay-and-total-comp': 'US pay and total comp',
  'uk-and-eu-payslips': 'UK and EU payslips',
  'working-for-a-foreign-employer-from-india': 'Working for a foreign employer from India',
  'returning-to-india': 'Returning to India',
};

export function subcategoryTitle(slug: string): string {
  const label = LABELS[slug];
  if (label) return label;
  const words = slug.replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function findCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function isSubcategory(category: string, subcategory: string): boolean {
  return findCategory(category)?.subcategories.includes(subcategory) ?? false;
}
