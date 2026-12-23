export interface NavLinkItem {
  id: string;
  href: string;
  labelKey: string;
  descriptionKey?: string;
  badgeType?: 'online' | 'officeAssisted' | 'demo';
}

export interface MegaMenuColumn {
  id: string;
  titleKey: string;
  items: NavLinkItem[];
}

export const PRIMARY_NAV_ITEMS: readonly NavLinkItem[] = [
  { id: 'services', href: '/services', labelKey: 'nav.services' },
  { id: 'track', href: '/track', labelKey: 'nav.track' },
  { id: 'verify', href: '/verify', labelKey: 'nav.verify' },
  { id: 'guides', href: '/guides', labelKey: 'nav.guides' },
  { id: 'laws', href: '/laws', labelKey: 'nav.laws' },
  { id: 'help', href: '/help', labelKey: 'nav.help' },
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
        badgeType: 'online',
      },
      {
        id: 'birth-apply',
        href: '/services/birth/apply',
        labelKey: 'megaMenu.birth.apply.title',
        descriptionKey: 'megaMenu.birth.apply.desc',
        badgeType: 'online',
      },
      {
        id: 'birth-correction',
        href: '/services/birth/correction',
        labelKey: 'megaMenu.birth.correction.title',
        descriptionKey: 'megaMenu.birth.correction.desc',
        badgeType: 'online',
      },
      {
        id: 'birth-reprint',
        href: '/services/birth/reprint',
        labelKey: 'megaMenu.birth.reprint.title',
        descriptionKey: 'megaMenu.birth.reprint.desc',
        badgeType: 'officeAssisted',
      },
      {
        id: 'birth-search',
        href: '/services/birth/search',
        labelKey: 'megaMenu.birth.search.title',
        descriptionKey: 'megaMenu.birth.search.desc',
        badgeType: 'online',
      },
      {
        id: 'birth-cancel',
        href: '/services/birth/cancel',
        labelKey: 'megaMenu.birth.cancel.title',
        descriptionKey: 'megaMenu.birth.cancel.desc',
        badgeType: 'officeAssisted',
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
        badgeType: 'online',
      },
      {
        id: 'death-apply',
        href: '/services/death/apply',
        labelKey: 'megaMenu.death.apply.title',
        descriptionKey: 'megaMenu.death.apply.desc',
        badgeType: 'online',
      },
      {
        id: 'death-correction',
        href: '/services/death/correction',
        labelKey: 'megaMenu.death.correction.title',
        descriptionKey: 'megaMenu.death.correction.desc',
        badgeType: 'officeAssisted',
      },
      {
        id: 'death-reprint',
        href: '/services/death/reprint',
        labelKey: 'megaMenu.death.reprint.title',
        descriptionKey: 'megaMenu.death.reprint.desc',
        badgeType: 'officeAssisted',
      },
      {
        id: 'death-search',
        href: '/services/death/search',
        labelKey: 'megaMenu.death.search.title',
        descriptionKey: 'megaMenu.death.search.desc',
        badgeType: 'online',
      },
      {
        id: 'death-cancel',
        href: '/services/death/cancel',
        labelKey: 'megaMenu.death.cancel.title',
        descriptionKey: 'megaMenu.death.cancel.desc',
        badgeType: 'officeAssisted',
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
        badgeType: 'online',
      },
      {
        id: 'tool-print',
        href: '/print',
        labelKey: 'megaMenu.tools.print.title',
        descriptionKey: 'megaMenu.tools.print.desc',
        badgeType: 'online',
      },
      {
        id: 'tool-fees',
        href: '/guides/fees-documents',
        labelKey: 'megaMenu.tools.fees.title',
        descriptionKey: 'megaMenu.tools.fees.desc',
      },
      {
        id: 'tool-design-system',
        href: '/design-system',
        labelKey: 'megaMenu.tools.designSystem.title',
        descriptionKey: 'megaMenu.tools.designSystem.desc',
        badgeType: 'demo',
      },
    ],
  },
] as const;
