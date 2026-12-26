import type { AbstractIntlMessages } from 'next-intl';

/**
 * Easy Bangla ("সহজ বাংলা") Plain-Language Localization Overlay
 * --------------------------------------------------------------
 * Simplifies dense institutional labels and instructions into everyday,
 * citizen-friendly Bengali while preserving legal accuracy and official rules.
 * Applied dynamically via NextIntlClientProvider whenever Easy Bangla mode is active.
 */
export const EASY_BANGLA_OVERRIDES: AbstractIntlMessages = {
  home: {
    hero: {
      subtitle: 'সহজ বাংলায় জন্ম-মৃত্যু নিবন্ধন করুন, সনদ যাচাই করুন ও আবেদনের খোঁজ নিন।',
      tasks: {
        birthApply: {
          title: 'জন্ম নিবন্ধন করুন',
          desc: 'নতুন শিশু বা নিজের জন্ম নিবন্ধনের আবেদন করুন',
        },
        deathApply: {
          title: 'মৃত্যু নিবন্ধন করুন',
          desc: 'মৃত ব্যক্তির জন্ম নম্বর দিয়ে মৃত্যু নিবন্ধন করুন',
        },
        verify: {
          title: 'সনদ আসল কিনা দেখুন',
          desc: '১৭ ডিজিট নম্বর দিয়ে সনদ যাচাই করুন',
        },
        track: {
          title: 'আবেদন এখন কোথায় আছে',
          desc: 'লগইন ছাড়াই আপনার আবেদনের সর্বশেষ অবস্থা দেখুন',
        },
        correction: {
          title: 'ভুল তথ্য ঠিক করুন',
          desc: 'নাম, তারিখ, মা-বাবার নাম বা ঠিকানা সংশোধন করুন',
        },
        reprint: {
          title: 'সনদের আরেকটি কপি',
          desc: 'হারানো বা নষ্ট সনদের নতুন কপি (পুনঃমুদ্রণ) নিন',
        },
      },
    },
    feeSection: {
      title: 'কী কী কাগজ লাগবে ও কত টাকা লাগবে',
      subtitle: 'বয়স বা অবস্থান বেছে নিয়ে সহজ ভাষায় কাগজ ও ফি দেখে নিন।',
    },
    quickVerify: {
      title: 'সনদ যাচাই ও আবেদন এখন কোথায় আছে',
      tabTrack: 'আবেদন কোথায় আছে',
    },
  },
  feeFinder: {
    documentsHeading: 'কী কী কাগজ লাগবে',
    feeHeading: 'কত টাকা লাগবে (নমুনা)',
    applyCta: 'এখনই আবেদন করুন',
    allFeesCta: 'সব ফি দেখুন',
  },
  birthService: {
    hero: {
      title: 'জন্ম নিবন্ধন (সহজ নির্দেশিকা)',
      subtitle: 'আবেদন করার আগে জেনে নিন—কার জন্য আবেদন করবেন, কী কী কাগজ লাগবে, কত টাকা লাগবে এবং কোথায় যেতে হবে।',
      primaryCta: 'নতুন জন্ম নিবন্ধন শুরু করুন',
      secondaryCta: 'আমার কী কী কাগজ লাগবে দেখুন',
    },
    overview: {
      items: {
        whoCanApply: { title: 'কারা আবেদন করতে পারবেন' },
        requiredDocs: { title: 'কী কী কাগজ লাগবে' },
        fees: { title: 'কত টাকা লাগবে' },
        processingTime: { title: 'কত দিন লাগতে পারে' },
        whereToSubmit: { title: 'কোথায় যেতে হবে' },
        howToCollect: { title: 'সনদ কীভাবে হাতে পাবেন' },
      },
    },
    guide: {
      title: 'সহজ কাগজ ও ফি যাচাই গাইড',
      qAge: 'যার নিবন্ধন করবেন তার বয়স কত?',
      qBirthPlace: 'জন্ম কোথায় হয়েছিল?',
      qRelation: 'আবেদনটি কে করছেন?',
      qLocation: 'কোন অফিস থেকে নিবন্ধন করবেন?',
      sampleFeeLabel: 'কত টাকা লাগবে (নমুনা)',
      verifiedFreeFeeLabel: 'কত টাকা লাগবে (০–৪৫ দিন)',
      mandatorySectionTitle: 'যেসব কাগজ অবশ্যই লাগবে',
      supportingSectionTitle: 'বাড়তি সহায়ক কাগজ (না থাকলেও চলবে)',
      checklistTitle: 'আপনার জন্য কী কী কাগজ লাগবে (নমুনা)',
      startApplyBtn: 'আবেদন শুরু করুন',
    },
    summary: {
      ageLabel: 'যার নিবন্ধন করবেন (বয়স)',
      locationLabel: 'কোথায় যেতে হবে',
      feeLabel: 'কত টাকা লাগবে',
      officeLabel: 'অফিসের ধরন',
      timeLabel: 'কত দিন লাগতে পারে',
      docsProgressLabel: 'কী কী কাগজ প্রস্তুত',
    },
    related: {
      items: {
        reprint: {
          title: 'সনদের আরেকটি কপি (পুনঃমুদ্রণ)',
        },
        correction: {
          title: 'ভুল তথ্য ঠিক করুন (সংশোধন)',
        },
      },
    },
  },
  deathService: {
    overview: {
      items: {
        documents: { title: 'কী কী কাগজ লাগবে' },
        fees: { title: 'কত টাকা লাগবে' },
        time: { title: 'কত দিন লাগতে পারে' },
        where: { title: 'কোথায় যেতে হবে' },
      },
    },
    guide: {
      title: 'মৃত্যু নিবন্ধনে কী কী কাগজ ও কত টাকা লাগবে',
      feeLabel: 'কত টাকা লাগবে',
      locationLabel: 'কোথায় যেতে হবে',
    },
    related: {
      reprint: { title: 'সনদের আরেকটি কপি (পুনঃমুদ্রণ)' },
    },
  },
  track: {
    pageTitle: 'আপনার আবেদন এখন কোথায় আছে',
    result: {
      officeLabel: 'কোথায় যেতে হবে (কার্যালয়)',
      timelineHeading: 'আবেদন কোন ধাপে আছে',
    },
  },
  servicePicker: {
    reprint: {
      title: 'কোন সনদের আরেকটি কপি (পুনঃমুদ্রণ) নেবেন?',
      subtitle: 'সঠিক ফর্ম খুলতে জন্ম নিবন্ধন অথবা মৃত্যু নিবন্ধন বেছে নিন।',
    },
    correction: {
      title: 'কোন সনদের ভুল তথ্য ঠিক করবেন?',
      subtitle: 'সঠিক ফর্ম খুলতে জন্ম নিবন্ধন অথবা মৃত্যু নিবন্ধন বেছে নিন।',
    },
  },
  birthWizard: {
    fields: {
      relationLabel: 'যার নিবন্ধন করবেন তার সাথে আপনার সম্পর্ক',
      docChecklistTitle: 'আপনার বয়স অনুযায়ী কী কী কাগজ লাগবে',
    },
  },
};

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

/** Lightweight immutable deep merge for applying Easy Bangla overrides over base Bangla messages. */
export function mergeIntlMessages(
  base: AbstractIntlMessages,
  overrides: AbstractIntlMessages,
): AbstractIntlMessages {
  const result: Record<string, unknown> = { ...base };
  for (const [key, overrideVal] of Object.entries(overrides)) {
    const baseVal = result[key];
    if (isPlainObject(baseVal) && isPlainObject(overrideVal)) {
      result[key] = mergeIntlMessages(
        baseVal as AbstractIntlMessages,
        overrideVal as AbstractIntlMessages,
      );
    } else {
      result[key] = overrideVal;
    }
  }
  return result as AbstractIntlMessages;
}
