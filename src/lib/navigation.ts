export type NavIconKey =
  | 'services'
  | 'track'
  | 'verify'
  | 'guides'
  | 'laws'
  | 'help'
  | 'birthOverview'
  | 'birthApply'
  | 'deathOverview'
  | 'deathApply'
  | 'correction'
  | 'reprint'
  | 'search'
  | 'cancel'
  | 'print'
  | 'fees'
  | 'designSystem';

export interface NavLinkItem {
  id: string;
  href: string;
  labelKey: string;
  descriptionKey?: string;
  iconKey: NavIconKey;
  badgeType?: 'online' | 'officeAssisted' | 'demo';
  isFree45?: boolean;
  draftStorageKey?: string;
  keywords?: string;
}

export interface MegaMenuColumn {
  id: 'birth' | 'death' | 'tools';
  titleKey: string;
  items: readonly NavLinkItem[];
}

export const PRIMARY_NAV_ITEMS: readonly NavLinkItem[] = [
  { id: 'services', href: '/services', labelKey: 'nav.services', iconKey: 'services' },
  { id: 'track', href: '/track', labelKey: 'nav.track', iconKey: 'track' },
  { id: 'verify', href: '/verify', labelKey: 'nav.verify', iconKey: 'verify' },
  { id: 'guides', href: '/guides', labelKey: 'nav.guides', iconKey: 'guides' },
  { id: 'laws', href: '/laws', labelKey: 'nav.laws', iconKey: 'laws' },
  { id: 'help', href: '/help', labelKey: 'nav.help', iconKey: 'help' },
] as const;

export const SERVICES_MEGA_MENU: readonly MegaMenuColumn[] = [
  {
    id: 'birth',
    titleKey: 'megaMenu.birth.title',
    items: [
      {
        id: 'birth-overview',
        href: '/services/birth',
        labelKey: 'megaMenu.birth.overview.title',
        descriptionKey: 'megaMenu.birth.overview.desc',
        iconKey: 'birthOverview',
        badgeType: 'online',
        keywords: 'জন্ম নিবন্ধন সেবা যোগ্যতা কাগজপত্র চেকলিস্ট birth service eligibility guide checklist',
      },
      {
        id: 'birth-apply',
        href: '/services/birth/apply',
        labelKey: 'megaMenu.birth.apply.title',
        descriptionKey: 'megaMenu.birth.apply.desc',
        iconKey: 'birthApply',
        badgeType: 'online',
        isFree45: true,
        draftStorageKey: 'bdris.draft.birth.v1',
        keywords: 'নতুন জন্ম নিবন্ধন আবেদন ফরম শিশু বিনা ফি new birth registration application apply free',
      },
      {
        id: 'birth-correction',
        href: '/services/birth/correction',
        labelKey: 'megaMenu.birth.correction.title',
        descriptionKey: 'megaMenu.birth.correction.desc',
        iconKey: 'correction',
        badgeType: 'online',
        keywords: 'জন্ম তথ্য সংশোধন নাম জন্ম তারিখ পিতা মাতা ঠিকানা birth correction edit update name dob',
      },
      {
        id: 'birth-reprint',
        href: '/services/birth/reprint',
        labelKey: 'megaMenu.birth.reprint.title',
        descriptionKey: 'megaMenu.birth.reprint.desc',
        iconKey: 'reprint',
        badgeType: 'officeAssisted',
        keywords: 'জন্ম সনদ পুনঃমুদ্রণ নকল হারানো ডুপ্লিকেট birth certificate reprint duplicate copy',
      },
      {
        id: 'birth-search',
        href: '/services/birth/search',
        labelKey: 'megaMenu.birth.search.title',
        descriptionKey: 'megaMenu.birth.search.desc',
        iconKey: 'search',
        badgeType: 'online',
        keywords: 'জন্ম রেকর্ড অনুসন্ধান তথ্য খুঁজুন ইউবিআরএন birth record search lookup ubrn',
      },
      {
        id: 'birth-cancel',
        href: '/services/birth/cancel',
        labelKey: 'megaMenu.birth.cancel.title',
        descriptionKey: 'megaMenu.birth.cancel.desc',
        iconKey: 'cancel',
        badgeType: 'officeAssisted',
        keywords: 'জন্ম সনদ বাতিল দ্বৈত নিবন্ধন birth certificate cancel cancellation duplicate',
      },
    ],
  },
  {
    id: 'death',
    titleKey: 'megaMenu.death.title',
    items: [
      {
        id: 'death-overview',
        href: '/services/death',
        labelKey: 'megaMenu.death.overview.title',
        descriptionKey: 'megaMenu.death.overview.desc',
        iconKey: 'deathOverview',
        badgeType: 'online',
        keywords: 'মৃত্যু নিবন্ধন সেবা কাগজপত্র যোগ্যতা death service guide documents eligibility',
      },
      {
        id: 'death-apply',
        href: '/services/death/apply',
        labelKey: 'megaMenu.death.apply.title',
        descriptionKey: 'megaMenu.death.apply.desc',
        iconKey: 'deathApply',
        badgeType: 'online',
        isFree45: true,
        draftStorageKey: 'bdris.draft.death.v1',
        keywords: 'নতুন মৃত্যু নিবন্ধন আবেদন ফরম new death registration application apply free',
      },
      {
        id: 'death-correction',
        href: '/services/death/correction',
        labelKey: 'megaMenu.death.correction.title',
        descriptionKey: 'megaMenu.death.correction.desc',
        iconKey: 'correction',
        badgeType: 'officeAssisted',
        keywords: 'মৃত্যু তথ্য সংশোধন death correction update edit',
      },
      {
        id: 'death-reprint',
        href: '/services/death/reprint',
        labelKey: 'megaMenu.death.reprint.title',
        descriptionKey: 'megaMenu.death.reprint.desc',
        iconKey: 'reprint',
        badgeType: 'officeAssisted',
        keywords: 'মৃত্যু সনদ পুনঃমুদ্রণ নকল death certificate reprint duplicate copy',
      },
      {
        id: 'death-search',
        href: '/services/death/search',
        labelKey: 'megaMenu.death.search.title',
        descriptionKey: 'megaMenu.death.search.desc',
        iconKey: 'search',
        badgeType: 'online',
        keywords: 'মৃত্যু রেকর্ড অনুসন্ধান ইউডিআরএন death record search lookup udrn',
      },
      {
        id: 'death-cancel',
        href: '/services/death/cancel',
        labelKey: 'megaMenu.death.cancel.title',
        descriptionKey: 'megaMenu.death.cancel.desc',
        iconKey: 'cancel',
        badgeType: 'officeAssisted',
        keywords: 'মৃত্যু সনদ বাতিল দ্বৈত নিবন্ধন death certificate cancel cancellation',
      },
    ],
  },
  {
    id: 'tools',
    titleKey: 'megaMenu.tools.title',
    items: [
      {
        id: 'tool-verify',
        href: '/verify',
        labelKey: 'megaMenu.tools.verify.title',
        descriptionKey: 'megaMenu.tools.verify.desc',
        iconKey: 'verify',
        badgeType: 'online',
        keywords: 'সনদ যাচাই ভেরিফাই ১৭ ডিজিট verify certificate everify ubrn udrn',
      },
      {
        id: 'tool-print',
        href: '/print',
        labelKey: 'megaMenu.tools.print.title',
        descriptionKey: 'megaMenu.tools.print.desc',
        iconKey: 'print',
        badgeType: 'online',
        keywords: 'আবেদনপত্র প্রিন্ট এফোর print application form a4',
      },
      {
        id: 'tool-fees',
        href: '/guides/fees-documents',
        labelKey: 'megaMenu.tools.fees.title',
        descriptionKey: 'megaMenu.tools.fees.desc',
        iconKey: 'fees',
        keywords: 'ফি সরকারি ফি প্রয়োজনীয় কাগজপত্র দলিল fees documents charges',
      },
      {
        id: 'tool-design-system',
        href: '/design-system',
        labelKey: 'megaMenu.tools.designSystem.title',
        descriptionKey: 'megaMenu.tools.designSystem.desc',
        iconKey: 'designSystem',
        badgeType: 'demo',
        keywords: 'ডিজাইন সিস্টেম কম্পোনেন্ট থিম design system ui components',
      },
    ],
  },
] as const;
