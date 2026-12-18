export interface SearchEntry {
  id: string;
  group: 'services' | 'guides' | 'faq';
  href: string;
  titleKey: string;
  descKey: string;
  keywordsKey: string;
}

export const CLIENT_SEARCH_INDEX: readonly SearchEntry[] = [
  {
    id: 'birth-apply',
    group: 'services',
    href: '/services/birth/apply',
    titleKey: 'searchPalette.items.birthApply.title',
    descKey: 'searchPalette.items.birthApply.desc',
    keywordsKey: 'searchPalette.items.birthApply.keywords',
  },
  {
    id: 'birth-correction',
    group: 'services',
    href: '/services/birth/correction',
    titleKey: 'searchPalette.items.birthCorrection.title',
    descKey: 'searchPalette.items.birthCorrection.desc',
    keywordsKey: 'searchPalette.items.birthCorrection.keywords',
  },
  {
    id: 'death-apply',
    group: 'services',
    href: '/services/death/apply',
    titleKey: 'searchPalette.items.deathApply.title',
    descKey: 'searchPalette.items.deathApply.desc',
    keywordsKey: 'searchPalette.items.deathApply.keywords',
  },
  {
    id: 'verify',
    group: 'services',
    href: '/verify',
    titleKey: 'searchPalette.items.verify.title',
    descKey: 'searchPalette.items.verify.desc',
    keywordsKey: 'searchPalette.items.verify.keywords',
  },
  {
    id: 'track',
    group: 'services',
    href: '/track',
    titleKey: 'searchPalette.items.track.title',
    descKey: 'searchPalette.items.track.desc',
    keywordsKey: 'searchPalette.items.track.keywords',
  },
  {
    id: 'print',
    group: 'services',
    href: '/print',
    titleKey: 'searchPalette.items.print.title',
    descKey: 'searchPalette.items.print.desc',
    keywordsKey: 'searchPalette.items.print.keywords',
  },
  {
    id: 'fees-guide',
    group: 'guides',
    href: '/guides/fees-documents',
    titleKey: 'searchPalette.items.feesGuide.title',
    descKey: 'searchPalette.items.feesGuide.desc',
    keywordsKey: 'searchPalette.items.feesGuide.keywords',
  },
  {
    id: 'laws-guide',
    group: 'guides',
    href: '/laws',
    titleKey: 'searchPalette.items.lawsGuide.title',
    descKey: 'searchPalette.items.lawsGuide.desc',
    keywordsKey: 'searchPalette.items.lawsGuide.keywords',
  },
  {
    id: 'design-system',
    group: 'guides',
    href: '/design-system',
    titleKey: 'searchPalette.items.designSystem.title',
    descKey: 'searchPalette.items.designSystem.desc',
    keywordsKey: 'searchPalette.items.designSystem.keywords',
  },
  {
    id: 'faq-2001',
    group: 'faq',
    href: '/guides/faq#rule-2001',
    titleKey: 'searchPalette.items.faq2001.title',
    descKey: 'searchPalette.items.faq2001.desc',
    keywordsKey: 'searchPalette.items.faq2001.keywords',
  },
  {
    id: 'faq-phone-limit',
    group: 'faq',
    href: '/guides/faq#phone-limit',
    titleKey: 'searchPalette.items.faqPhoneLimit.title',
    descKey: 'searchPalette.items.faqPhoneLimit.desc',
    keywordsKey: 'searchPalette.items.faqPhoneLimit.keywords',
  },
  {
    id: 'faq-twins',
    group: 'faq',
    href: '/guides/faq#twins-rule',
    titleKey: 'searchPalette.items.faqTwins.title',
    descKey: 'searchPalette.items.faqTwins.desc',
    keywordsKey: 'searchPalette.items.faqTwins.keywords',
  },
] as const;
