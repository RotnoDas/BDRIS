export interface BilingualLabel {
  id: string;
  bn: string;
  en: string;
}

export interface UpazilaNode extends BilingualLabel {
  unions: readonly BilingualLabel[];
}

export interface DistrictNode extends BilingualLabel {
  upazilas: readonly UpazilaNode[];
}

export interface DivisionNode extends BilingualLabel {
  districts: readonly DistrictNode[];
}

export interface MissionCountry extends BilingualLabel {
  missionBn: string;
  missionEn: string;
}

export const COUNTRIES: readonly BilingualLabel[] = [
  { id: 'BD', bn: 'বাংলাদেশ', en: 'Bangladesh' },
  { id: 'GB', bn: 'যুক্তরাজ্য', en: 'United Kingdom' },
  { id: 'US', bn: 'যুক্তরাষ্ট্র', en: 'United States' },
  { id: 'AE', bn: 'সংযুক্ত আরব আমিরাত', en: 'United Arab Emirates' },
  { id: 'SA', bn: 'সৌদি আরব', en: 'Saudi Arabia' },
  { id: 'MY', bn: 'মালয়েশিয়া', en: 'Malaysia' },
  { id: 'SG', bn: 'সিঙ্গাপুর', en: 'Singapore' },
  { id: 'CA', bn: 'কানাডা', en: 'Canada' },
  { id: 'AU', bn: 'অস্ট্রেলিয়া', en: 'Australia' },
] as const;

export const OVERSEAS_MISSIONS: readonly MissionCountry[] = [
  {
    id: 'GB',
    bn: 'যুক্তরাজ্য',
    en: 'United Kingdom',
    missionBn: 'বাংলাদেশ হাইকমিশন, লন্ডন (নমুনা)',
    missionEn: 'Bangladesh High Commission, London (Sample)',
  },
  {
    id: 'US',
    bn: 'যুক্তরাষ্ট্র',
    en: 'United States',
    missionBn: 'বাংলাদেশ দূতাবাস, ওয়াশিংটন ডিসি (নমুনা)',
    missionEn: 'Embassy of Bangladesh, Washington, D.C. (Sample)',
  },
  {
    id: 'AE',
    bn: 'সংযুক্ত আরব আমিরাত',
    en: 'United Arab Emirates',
    missionBn: 'বাংলাদেশ দূতাবাস, আবুধাবি (নমুনা)',
    missionEn: 'Embassy of Bangladesh, Abu Dhabi (Sample)',
  },
  {
    id: 'SA',
    bn: 'সৌদি আরব',
    en: 'Saudi Arabia',
    missionBn: 'বাংলাদেশ দূতাবাস, রিয়াদ (নমুনা)',
    missionEn: 'Embassy of Bangladesh, Riyadh (Sample)',
  },
  {
    id: 'MY',
    bn: 'মালয়েশিয়া',
    en: 'Malaysia',
    missionBn: 'বাংলাদেশ হাইকমিশন, কুয়ালালামপুর (নমুনা)',
    missionEn: 'Bangladesh High Commission, Kuala Lumpur (Sample)',
  },
  {
    id: 'SG',
    bn: 'সিঙ্গাপুর',
    en: 'Singapore',
    missionBn: 'বাংলাদেশ হাইকমিশন, সিঙ্গাপুর (নমুনা)',
    missionEn: 'Bangladesh High Commission, Singapore (Sample)',
  },
  {
    id: 'CA',
    bn: 'কানাডা',
    en: 'Canada',
    missionBn: 'বাংলাদেশ হাইকমিশন, অটোয়া (নমুনা)',
    missionEn: 'Bangladesh High Commission, Ottawa (Sample)',
  },
  {
    id: 'AU',
    bn: 'অস্ট্রেলিয়া',
    en: 'Australia',
    missionBn: 'বাংলাদেশ হাইকমিশন, ক্যানবেরা (নমুনা)',
    missionEn: 'Bangladesh High Commission, Canberra (Sample)',
  },
] as const;

/**
 * Representative mock cascading geographic hierarchy for Bangladesh.
 * Wards are naturally sorted numerically (1, 2, 3...) — fixing live site's lexicographic sort bug.
 */
export const BD_DIVISIONS: readonly DivisionNode[] = [
  {
    id: 'dhaka',
    bn: 'ঢাকা',
    en: 'Dhaka',
    districts: [
      {
        id: 'dhaka-dist',
        bn: 'ঢাকা',
        en: 'Dhaka',
        upazilas: [
          {
            id: 'dncc',
            bn: 'ঢাকা উত্তর সিটি কর্পোরেশন',
            en: 'Dhaka North City Corporation',
            unions: [
              { id: 'dncc-w1', bn: 'অঞ্চল-১ · ওয়ার্ড ১ (উত্তরা)', en: 'Zone 1 · Ward 1 (Uttara)' },
              { id: 'dncc-w2', bn: 'অঞ্চল-২ · ওয়ার্ড ২ (মিরপুর)', en: 'Zone 2 · Ward 2 (Mirpur)' },
              { id: 'dncc-w3', bn: 'অঞ্চল-৩ · ওয়ার্ড ১৮ (গুলশান)', en: 'Zone 3 · Ward 18 (Gulshan)' },
              {
                id: 'dncc-w4',
                bn: 'অঞ্চল-৫ · ওয়ার্ড ২৯ (মোহাম্মদপুর)',
                en: 'Zone 5 · Ward 29 (Mohammadpur)',
              },
            ],
          },
          {
            id: 'dscc',
            bn: 'ঢাকা দক্ষিণ সিটি কর্পোরেশন',
            en: 'Dhaka South City Corporation',
            unions: [
              {
                id: 'dscc-w1',
                bn: 'অঞ্চল-১ · ওয়ার্ড ১৫ (ধানমন্ডি)',
                en: 'Zone 1 · Ward 15 (Dhanmondi)',
              },
              { id: 'dscc-w2', bn: 'অঞ্চল-২ · ওয়ার্ড ৯ (মতিঝিল)', en: 'Zone 2 · Ward 9 (Motijheel)' },
              { id: 'dscc-w3', bn: 'অঞ্চল-৪ · ওয়ার্ড ৩১ (লালবাগ)', en: 'Zone 4 · Ward 31 (Lalbagh)' },
            ],
          },
          {
            id: 'savar',
            bn: 'সাভার উপজেলা',
            en: 'Savar Upazila',
            unions: [
              { id: 'savar-p', bn: 'সাভার পৌরসভা · ওয়ার্ড ১', en: 'Savar Pourashava · Ward 1' },
              { id: 'savar-a', bn: 'আশুলিয়া ইউনিয়ন · ওয়ার্ড ৩', en: 'Ashulia Union · Ward 3' },
              { id: 'savar-b', bn: 'বিরুলিয়া ইউনিয়ন · ওয়ার্ড ৫', en: 'Birulia Union · Ward 5' },
            ],
          },
        ],
      },
      {
        id: 'gazipur',
        bn: 'গাজীপুর',
        en: 'Gazipur',
        upazilas: [
          {
            id: 'gcc',
            bn: 'গাজীপুর সিটি কর্পোরেশন',
            en: 'Gazipur City Corporation',
            unions: [
              { id: 'gcc-w1', bn: 'অঞ্চল-১ · ওয়ার্ড ১ (টঙ্গী)', en: 'Zone 1 · Ward 1 (Tongi)' },
              {
                id: 'gcc-w2',
                bn: 'অঞ্চল-৪ · ওয়ার্ড ২৭ (জয়দেবপুর)',
                en: 'Zone 4 · Ward 27 (Joydebpur)',
              },
            ],
          },
          {
            id: 'sreepur',
            bn: 'শ্রীপুর উপজেলা',
            en: 'Sreepur Upazila',
            unions: [
              { id: 'sree-p', bn: 'শ্রীপুর পৌরসভা · ওয়ার্ড ২', en: 'Sreepur Pourashava · Ward 2' },
              { id: 'sree-m', bn: 'মাওনা ইউনিয়ন · ওয়ার্ড ৪', en: 'Mawna Union · Ward 4' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'chattogram',
    bn: 'চট্টগ্রাম',
    en: 'Chattogram',
    districts: [
      {
        id: 'ctg-dist',
        bn: 'চট্টগ্রাম',
        en: 'Chattogram',
        upazilas: [
          {
            id: 'ccc',
            bn: 'চট্টগ্রাম সিটি কর্পোরেশন',
            en: 'Chattogram City Corporation',
            unions: [
              { id: 'ccc-w1', bn: 'ওয়ার্ড ৮ (শুলকবহর)', en: 'Ward 8 (Shulakbahar)' },
              { id: 'ccc-w2', bn: 'ওয়ার্ড ১৫ (বাগমনিরাম)', en: 'Ward 15 (Bagmoniram)' },
              { id: 'ccc-w3', bn: 'ওয়ার্ড ২১ (জামালখান)', en: 'Ward 21 (Jamalkhan)' },
            ],
          },
          {
            id: 'hathazari',
            bn: 'হাটহাজারী উপজেলা',
            en: 'Hathazari Upazila',
            unions: [
              {
                id: 'hat-p',
                bn: 'হাটহাজারী পৌরসভা · ওয়ার্ড ১',
                en: 'Hathazari Pourashava · Ward 1',
              },
              { id: 'hat-f', bn: 'ফতেপুর ইউনিয়ন · ওয়ার্ড ৩', en: 'Fatehpur Union · Ward 3' },
            ],
          },
        ],
      },
      {
        id: 'coxsbazar',
        bn: 'কক্সবাজার',
        en: 'Cox’s Bazar',
        upazilas: [
          {
            id: 'cox-sadar',
            bn: 'কক্সবাজার সদর উপজেলা',
            en: 'Cox’s Bazar Sadar Upazila',
            unions: [
              {
                id: 'cox-p',
                bn: 'কক্সবাজার পৌরসভা · ওয়ার্ড ৪',
                en: 'Cox’s Bazar Pourashava · Ward 4',
              },
              { id: 'cox-j', bn: 'ঝিলংজা ইউনিয়ন · ওয়ার্ড ২', en: 'Jhilongja Union · Ward 2' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rajshahi',
    bn: 'রাজশাহী',
    en: 'Rajshahi',
    districts: [
      {
        id: 'raj-dist',
        bn: 'রাজশাহী',
        en: 'Rajshahi',
        upazilas: [
          {
            id: 'rcc',
            bn: 'রাজশাহী সিটি কর্পোরেশন',
            en: 'Rajshahi City Corporation',
            unions: [
              { id: 'rcc-w1', bn: 'ওয়ার্ড ১২ (সাহেব বাজার)', en: 'Ward 12 (Shaheb Bazar)' },
              { id: 'rcc-w2', bn: 'ওয়ার্ড ২৪ (কাজলা)', en: 'Ward 24 (Kazla)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'khulna',
    bn: 'খুলনা',
    en: 'Khulna',
    districts: [
      {
        id: 'khl-dist',
        bn: 'খুলনা',
        en: 'Khulna',
        upazilas: [
          {
            id: 'kcc',
            bn: 'খুলনা সিটি কর্পোরেশন',
            en: 'Khulna City Corporation',
            unions: [
              { id: 'kcc-w1', bn: 'ওয়ার্ড ১৬ (সোনাডাঙ্গা)', en: 'Ward 16 (Sonadanga)' },
              { id: 'kcc-w2', bn: 'ওয়ার্ড ২৪ (নিরালা)', en: 'Ward 24 (Nirala)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sylhet',
    bn: 'সিলেট',
    en: 'Sylhet',
    districts: [
      {
        id: 'syl-dist',
        bn: 'সিলেট',
        en: 'Sylhet',
        upazilas: [
          {
            id: 'scc',
            bn: 'সিলেট সিটি কর্পোরেশন',
            en: 'Sylhet City Corporation',
            unions: [
              { id: 'scc-w1', bn: 'ওয়ার্ড ২ (দরগাহ গেইট)', en: 'Ward 2 (Dargah Gate)' },
              { id: 'scc-w2', bn: 'ওয়ার্ড ১৭ (আম্বরখানা)', en: 'Ward 17 (Ambarkhana)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'barishal',
    bn: 'বরিশাল',
    en: 'Barishal',
    districts: [
      {
        id: 'bar-dist',
        bn: 'বরিশাল',
        en: 'Barishal',
        upazilas: [
          {
            id: 'bcc',
            bn: 'বরিশাল সিটি কর্পোরেশন',
            en: 'Barishal City Corporation',
            unions: [
              { id: 'bcc-w1', bn: 'ওয়ার্ড ১০ (বগুড়া রোড)', en: 'Ward 10 (Bogura Road)' },
              { id: 'bcc-w2', bn: 'ওয়ার্ড ১৬ (নথুল্লাবাদ)', en: 'Ward 16 (Nathullabad)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rangpur',
    bn: 'রংপুর',
    en: 'Rangpur',
    districts: [
      {
        id: 'rng-dist',
        bn: 'রংপুর',
        en: 'Rangpur',
        upazilas: [
          {
            id: 'rpcc',
            bn: 'রংপুর সিটি কর্পোরেশন',
            en: 'Rangpur City Corporation',
            unions: [
              { id: 'rpcc-w1', bn: 'ওয়ার্ড ১৮ (জাহাজ কোম্পানি মোড়)', en: 'Ward 18 (Jahaj Company)' },
              { id: 'rpcc-w2', bn: 'ওয়ার্ড ২৩ (কামাল কাছনা)', en: 'Ward 23 (Kamal Kachna)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'mymensingh',
    bn: 'ময়মনসিংহ',
    en: 'Mymensingh',
    districts: [
      {
        id: 'mym-dist',
        bn: 'ময়মনসিংহ',
        en: 'Mymensingh',
        upazilas: [
          {
            id: 'mcc',
            bn: 'ময়মনসিংহ সিটি কর্পোরেশন',
            en: 'Mymensingh City Corporation',
            unions: [
              { id: 'mcc-w1', bn: 'ওয়ার্ড ৮ (গাঙ্গিনারপাড়)', en: 'Ward 8 (Ganginarpar)' },
              { id: 'mcc-w2', bn: 'ওয়ার্ড ১৪ (চরপাড়া)', en: 'Ward 14 (Charpara)' },
            ],
          },
        ],
      },
    ],
  },
] as const;

export interface AddressValue {
  country: string;
  division: string;
  district: string;
  upazila: string;
  union: string;
  postOfficeBn: string;
  postOfficeEn: string;
  villageBn: string;
  villageEn: string;
}

export const EMPTY_ADDRESS: AddressValue = {
  country: 'BD',
  division: '',
  district: '',
  upazila: '',
  union: '',
  postOfficeBn: '',
  postOfficeEn: '',
  villageBn: '',
  villageEn: '',
};

export function resolveGeoLabel(
  address: AddressValue,
  locale: 'bn' | 'en',
): {
  country: string;
  division: string;
  district: string;
  upazila: string;
  union: string;
} {
  const countryObj = COUNTRIES.find((c) => c.id === address.country);
  const divObj = BD_DIVISIONS.find((d) => d.id === address.division);
  const distObj = divObj?.districts.find((d) => d.id === address.district);
  const upaObj = distObj?.upazilas.find((u) => u.id === address.upazila);
  const unionObj = upaObj?.unions.find((u) => u.id === address.union);

  return {
    country: countryObj ? countryObj[locale] : address.country,
    division: divObj ? divObj[locale] : address.division,
    district: distObj ? distObj[locale] : address.district,
    upazila: upaObj ? upaObj[locale] : address.upazila,
    union: unionObj ? unionObj[locale] : address.union,
  };
}
