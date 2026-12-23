export interface BnNarrationClip {
  id: string;
  src: string;
  caption: string;
}

export interface BnNarrationTrack {
  prefix: string;
  clips: readonly BnNarrationClip[];
}

/**
 * Studio-quality offline Bangladeshi Bangla (bn-BD-NabanitaNeural) page narration tracks.
 * Stored statically in public/audio/bn/ so Chrome on Windows and every browser plays real
 * Bangladeshi Bangla audio with 0ms external latency, full offline support, real-time speed
 * adjustment (0.85x / 1x / 1.2x), exact Pause/Resume, and synced Bangla subtitles.
 * Ordered most-specific prefix first.
 */
export const BN_NARRATION_TRACKS: readonly BnNarrationTrack[] = [
  {
    prefix: '/services/birth/apply',
    clips: [
      {
        id: 'birth-apply-1',
        src: '/audio/bn/birth-apply-1.mp3',
        caption: 'নতুন জন্ম নিবন্ধনের অনলাইন আবেদন ফরম। এখানে মোট আটটি সহজ ধাপে তথ্য পূরণ করতে হবে।',
      },
      {
        id: 'birth-apply-2',
        src: '/audio/bn/birth-apply-2.mp3',
        caption: 'নিবন্ধন কার্যালয় নির্বাচন, ব্যক্তির তথ্য, পিতামাতার জন্ম নিবন্ধন নম্বর, ঠিকানা ও প্রয়োজনীয় কাগজপত্র সংযুক্ত করুন।',
      },
      {
        id: 'birth-apply-3',
        src: '/audio/bn/birth-apply-3.mp3',
        caption: 'আপনার পূরণ করা তথ্য এই ব্রাউজারে স্বয়ংক্রিয়ভাবে খসড়া হিসেবে সংরক্ষিত থাকবে, যাতে যেকোনো সময় পুনরায় শুরু করতে পারেন।',
      },
    ],
  },
  {
    prefix: '/services/birth',
    clips: [
      {
        id: 'birth-service-1',
        src: '/audio/bn/birth-service-1.mp3',
        caption: 'জন্ম নিবন্ধন সেবা নির্দেশিকা। শিশুর জন্মের ৪৫ দিনের মধ্যে নিবন্ধন সম্পূর্ণ বিনামূল্যে করা যায়।',
      },
      {
        id: 'birth-service-2',
        src: '/audio/bn/birth-service-2.mp3',
        caption: 'আবেদন শুরুর আগে স্মার্ট যোগ্যতা ও কাগজপত্র নির্দেশিকা থেকে শিশুর বয়স ও নিবন্ধন স্থান অনুযায়ী প্রয়োজনীয় নথির তালিকা যাচাই করে নিন।',
      },
      {
        id: 'birth-service-3',
        src: '/audio/bn/birth-service-3.mp3',
        caption: 'অনলাইনে ফরম পূরণ ও মোবাইল ওটিপি যাচাই শেষে প্রিন্ট করা আবেদনপত্র এবং নথিপত্র স্থানীয় নিবন্ধন কার্যালয়ে জমা দিন।',
      },
      {
        id: 'birth-service-4',
        src: '/audio/bn/birth-service-4.mp3',
        caption: 'প্রস্তুত থাকলে নতুন জন্ম নিবন্ধনের আবেদন করুন বাটনে ক্লিক করে আট ধাপের সহজ ফরম শুরু করুন।',
      },
    ],
  },
  {
    prefix: '/services/death/apply',
    clips: [
      {
        id: 'death-apply-1',
        src: '/audio/bn/death-apply-1.mp3',
        caption: 'নতুন মৃত্যু নিবন্ধনের অনলাইন আবেদন ফরম। প্রথমে মৃত ব্যক্তির ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর ও জন্ম তারিখ দিয়ে তথ্য যাচাই করুন।',
      },
      {
        id: 'death-apply-2',
        src: '/audio/bn/death-apply-2.mp3',
        caption: 'এরপর মৃত্যুর তারিখ, স্থান, আবেদনকারীর তথ্য ও প্রমাণপত্র সংযুক্ত করে মোবাইল ওটিপি দিয়ে আবেদন সম্পন্ন করুন।',
      },
    ],
  },
  {
    prefix: '/services/death',
    clips: [
      {
        id: 'death-service-1',
        src: '/audio/bn/death-service-1.mp3',
        caption: 'মৃত্যু নিবন্ধন সেবা নির্দেশিকা। মৃত্যুর ৪৫ দিনের মধ্যে মৃত্যু নিবন্ধন সম্পূর্ণ বিনামূল্যে করা যায়।',
      },
      {
        id: 'death-service-2',
        src: '/audio/bn/death-service-2.mp3',
        caption: 'আবেদনের আগে মৃত ব্যক্তির ১৭ ডিজিটের জন্ম নিবন্ধন নম্বর এবং মৃত্যুর প্রমাণপত্র প্রস্তুত রাখুন।',
      },
      {
        id: 'death-service-3',
        src: '/audio/bn/death-service-3.mp3',
        caption: 'নতুন মৃত্যু নিবন্ধনের আবেদন শুরু করতে পাতার উপরের প্রধান বাটনে ক্লিক করুন।',
      },
    ],
  },
  {
    prefix: '/services',
    clips: [
      {
        id: 'services-1',
        src: '/audio/bn/services-1.mp3',
        caption: 'সকল জন্ম ও মৃত্যু নিবন্ধন নাগরিক সেবা।',
      },
      {
        id: 'services-2',
        src: '/audio/bn/services-2.mp3',
        caption: 'এখান থেকে নতুন আবেদন, তথ্য সংশোধন, সনদ পুনঃমুদ্রণ, সনদ বাতিলের আবেদন, রেকর্ড অনুসন্ধান এবং আবেদনপত্র প্রিন্ট করতে পারবেন।',
      },
      {
        id: 'services-3',
        src: '/audio/bn/services-3.mp3',
        caption: 'আপনার প্রয়োজনীয় সেবার কার্ডে ক্লিক করে সরাসরি অনলাইন প্রক্রিয়া শুরু করুন।',
      },
    ],
  },
  {
    prefix: '/verify',
    clips: [
      {
        id: 'verify-1',
        src: '/audio/bn/verify-1.mp3',
        caption: 'জন্ম ও মৃত্যু নিবন্ধন সনদ অনলাইন যাচাই সেবা।',
      },
      {
        id: 'verify-2',
        src: '/audio/bn/verify-2.mp3',
        caption: '১৭ ডিজিটের নিবন্ধন নম্বর, জন্ম বা মৃত্যুর তারিখ এবং সহজ যাচাই প্রশ্নের উত্তর দিয়ে মুহূর্তেই সনদের সঠিকতা পরীক্ষা করুন।',
      },
      {
        id: 'verify-3',
        src: '/audio/bn/verify-3.mp3',
        caption: 'ডেমো পরীক্ষার জন্য ১ দিয়ে শেষ হওয়া যেকোনো ১৭ ডিজিটের নম্বর ব্যবহার করতে পারেন।',
      },
    ],
  },
  {
    prefix: '/track',
    clips: [
      {
        id: 'track-1',
        src: '/audio/bn/track-1.mp3',
        caption: 'আবেদনের বর্তমান অবস্থা অনুসন্ধান সেবা। লগইন ছাড়াই আপনার আবেদনের অগ্রগতি দেখতে পারবেন।',
      },
      {
        id: 'track-2',
        src: '/audio/bn/track-2.mp3',
        caption: 'আবেদনের ধরন নির্বাচন করে আবেদন নম্বর ও তারিখ লিখুন এবং অবস্থা দেখুন বাটনে ক্লিক করুন।',
      },
      {
        id: 'track-3',
        src: '/audio/bn/track-3.mp3',
        caption: 'জমা দেওয়া, যাচাইকরণ, ফি পরিশোধ, অনুমোদন এবং সনদ প্রস্তুতের প্রতিটি ধাপ টাইমলাইনে স্পষ্টভাবে দেখাবে।',
      },
    ],
  },
  {
    prefix: '/guides',
    clips: [
      {
        id: 'guides-1',
        src: '/audio/bn/guides-1.mp3',
        caption: 'নাগরিক নির্দেশিকা, প্রয়োজনীয় কাগজপত্র, সরকারি ফি এবং সাধারণ জিজ্ঞাসা।',
      },
      {
        id: 'guides-2',
        src: '/audio/bn/guides-2.mp3',
        caption: 'দেশীয় ইউনিয়ন পরিষদ, পৌরসভা, সিটি কর্পোরেশন এবং বিদেশে বাংলাদেশ দূতাবাসের আবেদন পদ্ধতি এখানে ধাপে ধাপে দেওয়া আছে।',
      },
      {
        id: 'guides-3',
        src: '/audio/bn/guides-3.mp3',
        caption: 'আরও সহায়তার জন্য জাতীয় হেল্পলাইন ৩৩৩ অথবা বিদেশ ও টেলিফোন হতে ০৯৬৬৬৭৮৯৩৩৩ নম্বরে যোগাযোগ করুন।',
      },
    ],
  },
  {
    prefix: '/help',
    clips: [
      {
        id: 'guides-1',
        src: '/audio/bn/guides-1.mp3',
        caption: 'নাগরিক নির্দেশিকা, প্রয়োজনীয় কাগজপত্র, সরকারি ফি এবং সাধারণ জিজ্ঞাসা।',
      },
      {
        id: 'guides-3',
        src: '/audio/bn/guides-3.mp3',
        caption: 'আরও সহায়তার জন্য জাতীয় হেল্পলাইন ৩৩৩ অথবা বিদেশ ও টেলিফোন হতে ০৯৬৬৬৭৮৯৩৩৩ নম্বরে যোগাযোগ করুন।',
      },
    ],
  },
  {
    prefix: '/laws',
    clips: [
      {
        id: 'laws-1',
        src: '/audio/bn/laws-1.mp3',
        caption: 'জন্ম ও মৃত্যু নিবন্ধন আইন ২০০৪, বিধিমালা ২০১৮ এবং নির্দেশিকা ২০২১।',
      },
      {
        id: 'laws-2',
        src: '/audio/bn/laws-2.mp3',
        caption: 'আইনগত তথ্য ও জাতীয় নিবন্ধন পরিসংখ্যানের নমুনা চিত্র এই পাতায় উপস্থাপন করা হয়েছে।',
      },
    ],
  },
  {
    prefix: '/dashboard',
    clips: [
      {
        id: 'dashboard-1',
        src: '/audio/bn/dashboard-1.mp3',
        caption: 'নাগরিক আবেদন ড্যাশবোর্ড ও অ্যাকাউন্ট সেবা।',
      },
      {
        id: 'dashboard-2',
        src: '/audio/bn/dashboard-2.mp3',
        caption: 'এখান থেকে আপনার জমা দেওয়া আবেদন, সংরক্ষিত খসড়া এবং এ-ফোর প্রিন্ট কপি সহজেই পরিচালনা করতে পারবেন।',
      },
    ],
  },
  {
    prefix: '/login',
    clips: [
      {
        id: 'dashboard-1',
        src: '/audio/bn/dashboard-1.mp3',
        caption: 'নাগরিক আবেদন ড্যাশবোর্ড ও অ্যাকাউন্ট সেবা।',
      },
      {
        id: 'dashboard-2',
        src: '/audio/bn/dashboard-2.mp3',
        caption: 'এখান থেকে আপনার জমা দেওয়া আবেদন, সংরক্ষিত খসড়া এবং এ-ফোর প্রিন্ট কপি সহজেই পরিচালনা করতে পারবেন।',
      },
    ],
  },
  {
    prefix: '/',
    clips: [
      {
        id: 'home-1',
        src: '/audio/bn/home-1.mp3',
        caption: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের জন্ম ও মৃত্যু নিবন্ধন পোর্টালে স্বাগতম।',
      },
      {
        id: 'home-2',
        src: '/audio/bn/home-2.mp3',
        caption: 'এই একীভূত পোর্টাল থেকে সহজে, দ্রুত ও নিরাপদে জন্ম নিবন্ধন, মৃত্যু নিবন্ধন, সনদ যাচাই এবং আবেদনের অবস্থা জানতে পারবেন।',
      },
      {
        id: 'home-3',
        src: '/audio/bn/home-3.mp3',
        caption: 'শিশুর জন্মের ৪৫ দিনের মধ্যে জন্ম নিবন্ধন সম্পূর্ণ বিনামূল্যে করা যায়।',
      },
      {
        id: 'home-4',
        src: '/audio/bn/home-4.mp3',
        caption: 'যেকোনো সহায়তার জন্য নাগরিক হেল্পলাইন ৩৩৩ নম্বরে যোগাযোগ করুন অথবা উপরের অনুসন্ধান বক্স ব্যবহার করুন।',
      },
    ],
  },
];

const DEFAULT_BN_CLIPS: readonly BnNarrationClip[] = [
  {
    id: 'default-1',
    src: '/audio/bn/default-1.mp3',
    caption: 'বাংলাদেশ জন্ম ও মৃত্যু নিবন্ধন তথ্য ব্যবস্থাপনা পোর্টাল।',
  },
  {
    id: 'default-2',
    src: '/audio/bn/default-2.mp3',
    caption: 'উপরের নেভিগেশন মেনু বা দ্রুত অনুসন্ধান ব্যবহার করে জন্ম নিবন্ধন, মৃত্যু নিবন্ধন, সনদ যাচাই ও আবেদন ট্র্যাকিং সেবা গ্রহণ করুন।',
  },
];

export function getBnAudioClipsForRoute(pathname: string): readonly BnNarrationClip[] {
  const exactOrSub = BN_NARRATION_TRACKS.find(
    (track) =>
      track.prefix !== '/' &&
      (pathname === track.prefix || pathname.startsWith(`${track.prefix}/`)),
  );
  if (exactOrSub) return exactOrSub.clips;
  if (pathname === '/') {
    const home = BN_NARRATION_TRACKS.find((track) => track.prefix === '/');
    if (home) return home.clips;
  }
  return DEFAULT_BN_CLIPS;
}
