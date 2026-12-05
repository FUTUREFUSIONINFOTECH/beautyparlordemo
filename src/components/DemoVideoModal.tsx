import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  CheckCircle2,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {DeviceMode, PortalRole} from '../types';
import {ProductVisual} from './ProductVisual';\nimport {resolveImageUrl} from '../utils/imageUrl';

interface DemoChapter {
  id: string;
  indexLabel: string;
  title: string;
  titleTa: string;
  subtitle: string;
  subtitleTa: string;
  caption: string;
  captionTa: string;
  narration: string;
  narrationTa: string;
  startSec: number;
  endSec: number;
  targetRole: PortalRole;
  targetDevice: DeviceMode;
  roleLabel: string;
  accentColor: string;
  imageUrl: string;
  highlights: string[];
  flowMetrics: Array<{label: string; value: string}>;
  animatedSteps: string[];
}

const TOTAL_DURATION = 78;

const DEMO_CHAPTERS: DemoChapter[] = [
  {
    id: 'ch-customer',
    indexLabel: '01',
    title: 'Customer Mobile & Web Storefront',
    titleTa: 'வாடிக்கையாளர் மொபைல் & இணையதள ஷாப்பிங்',
    subtitle: '10 Beauty Categories, Product Details, Coupons & Online / COD Checkout',
    subtitleTa: '10 அழகு பிரிவுகள், முழு விவரம், கூப்பன் & ஆன்லைன் / COD பணம் செலுத்தல்',
    caption:
      'Customers browse 10 beauty categories, read individual product descriptions, apply GLOW15, and pay via Google Pay, UPI, Card, or Cash on Delivery.',
    captionTa:
      'வாடிக்கையாளர்கள் 10 அழகு பிரிவுகளில் பொருட்களைப் பார்த்து, முழு விளக்கத்தைப் படித்து, GLOW15 கூப்பன் மற்றும் Google Pay / COD மூலம் ஆர்டர் செய்கிறார்கள்.',
    narration:
      'Chapter one. Customers shop on the Android app or website across ten beauty categories, inspect product descriptions and salon profiles, apply coupons, and pay online or with cash on delivery.',
    narrationTa:
      'பகுதி ஒன்று. வாடிக்கையாளர்கள் ஆண்ட்ராய்டு ஆப் அல்லது இணையதளத்தில் பத்து அழகு பிரிவுகளிலும் பொருட்களைத் தேடி, முழு விளக்கத்தைப் பார்த்து, கூப்பன் தள்ளுபடியுடன் ஆன்லைன் அல்லது கேஷ் ஆன் டெலிவரி மூலம் ஆர்டர் செய்கிறார்கள்.',
    startSec: 0,
    endSec: 13,
    targetRole: 'customer',
    targetDevice: 'mobile',
    roleLabel: 'Customer App & Website',
    accentColor: '#881337',
    imageUrl: '/src/assets/images/hero_beauty_editorial_1796449600984.jpg',
    highlights: [
      'Skin, Hair, Face, Body, Bridal & Salon Tools',
      'Individual product descriptions & multi-image gallery',
      'Live cart, GLOW15 coupon & Google Pay / COD',
    ],
    flowMetrics: [
      {label: 'Categories', value: '10 Live'},
      {label: 'Coupon Applied', value: 'GLOW15 · 15% Off'},
      {label: 'Payment', value: 'Google Pay · Paid'},
    ],
    animatedSteps: [
      'Browse Skin Care & Bridal Makeup',
      'Inspect product description & parlour profile',
      'Apply GLOW15 & confirm Order #ORD-845',
    ],
  },
  {
    id: 'ch-seller-catalog',
    indexLabel: '02',
    title: 'Beauty Parlour Seller Catalog & Profile',
    titleTa: 'பியூட்டி பார்லர் விற்பனையாளர் & தயாரிப்பு நிர்வாகம்',
    subtitle: 'Parlour Logo Upload, Product Photos, Descriptions & Stock Control',
    subtitleTa: 'பார்லர் லோகோ, தயாரிப்பு புகைப்படம், தனிப்பட்ட விளக்கம் & ஸ்டாக் மேலாண்மை',
    caption:
      'Registered beauty parlours update their salon logo, upload custom product images and individual descriptions, and manage live inventory.',
    captionTa:
      'அங்கீகரிக்கப்பட்ட பியூட்டி பார்லர்கள் தங்கள் லோகோவை அப்டேட் செய்து, ஒவ்வொரு தயாரிப்புக்கும் புகைப்படம் மற்றும் முழு விளக்கத்தைச் சேர்த்து ஸ்டாக்கை நிர்வகிக்கிறார்கள்.',
    narration:
      'Chapter two. Verified beauty parlours upload their parlour logo, add products with custom photos and individual descriptions, and keep stock synced in real time.',
    narrationTa:
      'பகுதி இரண்டு. பியூட்டி பார்லர்கள் தங்கள் பார்லர் லோகோவைப் பதிவேற்றி, ஒவ்வொரு அழகு சாதனப் பொருளுக்கும் புகைப்படம் மற்றும் தனிப்பட்ட விளக்கத்தைச் சேர்த்து உடனுக்குடன் ஸ்டாக்கை நிர்வகிக்கிறார்கள்.',
    startSec: 13,
    endSec: 26,
    targetRole: 'seller',
    targetDevice: 'desktop',
    roleLabel: 'Seller Parlour Website',
    accentColor: '#9D174D',
    imageUrl: '/src/assets/images/prod_serum_vitamin_c_1796449600766.jpg',
    highlights: [
      'Upload Parlour Profile Logo & GST verification',
      'Add or edit product photos & full descriptions',
      'Automatic stock deduction when order is confirmed',
    ],
    flowMetrics: [
      {label: 'Parlour', value: 'Lumière Atelier'},
      {label: 'SKU Stock', value: '24 -> 23 Units'},
      {label: 'Catalog Sync', value: 'Instant'},
    ],
    animatedSteps: [
      'Upload Parlour Logo in Profile settings',
      'Add product photo & individual description',
      'Confirm incoming order & deduct stock',
    ],
  },
  {
    id: 'ch-seller-pack',
    indexLabel: '03',
    title: 'Order Processing & Dispatch Handoff',
    titleTa: 'ஆர்டர் பேக்கிங் & டெலிவரி தயார் நிலை',
    subtitle: 'Confirmed -> Processing -> Packed -> Ready for Pickup',
    subtitleTa: 'உறுதிப்படுத்தல் -> தயாரிப்பு -> பேக்கிங் -> பிக்கப் தயார்',
    caption:
      'The beauty parlour advances the order through Packing stages and marks it Ready for Pickup, notifying Super Admin dispatch.',
    captionTa:
      'பியூட்டி பார்லர் ஆர்டரை பேக்கிங் செய்து Ready for Pickup என மாற்றியவுடன் சூப்பர் அட்மினுக்கு உடனடி தகவல் செல்கிறது.',
    narration:
      'Chapter three. The salon team processes and packs the beauty kit and marks the parcel ready for pickup, triggering instant dispatch readiness for the platform admin.',
    narrationTa:
      'பகுதி மூன்று. பார்லர் குழு வாடிக்கையாளர் ஆர்டரை பேக் செய்து பிக்கப்பிற்கு தயாராக உள்ளது என மாற்றுகிறது. இது சூப்பர் அட்மினுக்கு உடனடியாகத் தெரிவிக்கப்படுகிறது.',
    startSec: 26,
    endSec: 39,
    targetRole: 'seller',
    targetDevice: 'desktop',
    roleLabel: 'Seller Fulfillment',
    accentColor: '#B45309',
    imageUrl: '/src/assets/images/prod_bridal_palette_1796449601753.jpg',
    highlights: [
      'Step-by-step status updates synced to Customer',
      'Invoice calculation with platform commission split',
      'Real-time notification sent to Admin Console',
    ],
    flowMetrics: [
      {label: 'Order Stage', value: 'Ready for Pickup'},
      {label: 'Seller Net', value: '88% Credited'},
      {label: 'Customer Tracking', value: 'Stage 5 of 9'},
    ],
    animatedSteps: [
      'Update status: Processing',
      'Quality check & pack items',
      'Mark Ready for Pickup',
    ],
  },
  {
    id: 'ch-admin',
    indexLabel: '04',
    title: 'Super Admin Control Console',
    titleTa: 'சூப்பர் அட்மின் கட்டுப்பாட்டு மையம்',
    subtitle: 'Parlour & Product Approvals, Fleet Assignment, Returns & Commissions',
    subtitleTa: 'பார்லர் & தயாரிப்பு அங்கீகாரம், டெலிவரி பார்ட்னர் ஒதுக்கீடு & கமிஷன் கணக்கு',
    caption:
      'Super Admin governs parlours, approves catalog listings, assigns an available Delivery Partner to the order, and resolves returns or exchanges.',
    captionTa:
      'சூப்பர் அட்மின் பார்லர்கள் மற்றும் தயாரிப்புகளை அங்கீகரித்து, ஆர்டருக்கு டெலிவரி பார்ட்னரை நியமித்து, கமிஷன் மற்றும் ரிட்டர்ன்களை நிர்வகிக்கிறார்.',
    narration:
      'Chapter four. From the Super Admin console, platform operators approve salons and products, assign an available delivery partner, and monitor commissions and return requests.',
    narrationTa:
      'பகுதி நான்கு. சூப்பர் அட்மின் தளத்தில் புதிய பார்லர்கள் மற்றும் பொருட்களுக்கு அனுமதி அளித்து, கிடைக்கும் டெலிவரி பார்ட்னரை ஆர்டருக்கு ஒதுக்கி, வருவாய் மற்றும் ரிட்டர்ன்களை கண்காணிக்கிறார்.',
    startSec: 39,
    endSec: 52,
    targetRole: 'admin',
    targetDevice: 'desktop',
    roleLabel: 'Super Admin Website',
    accentColor: '#1E293B',
    imageUrl: '/src/assets/images/prod_hydrating_cream_1796449601982.jpg',
    highlights: [
      'One-click Parlour & Product moderation approvals',
      'Assign Swiggy, Rapido, or Own Fleet partners',
      'Full financial ledger, coupons, categories & audit logs',
    ],
    flowMetrics: [
      {label: 'Assigned Partner', value: 'Karthik · Own Fleet'},
      {label: 'Platform Fee', value: '12% Auto-Split'},
      {label: 'Governance', value: '12 Modules'},
    ],
    animatedSteps: [
      'Verify parlour & product compliance',
      'Select Karthik Rajendran from active fleet',
      'Dispatch assignment sent to Delivery App',
    ],
  },
  {
    id: 'ch-delivery-otp',
    indexLabel: '05',
    title: 'Delivery Partner App & OTP Handover',
    titleTa: 'டெலிவரி பார்ட்னர் ஆப் & OTP சரிபார்ப்பு',
    subtitle: 'Pickup Scan, Out-for-Delivery Tracking & 4-Digit OTP Verification',
    subtitleTa: 'பார்சல் பிக்கப், நேரடி டிராக்கிங் & 4-இலக்க OTP டெலிவரி உறுதிப்படுத்தல்',
    caption:
      'Delivery partner picks up the parcel from the parlour, marks Out for Delivery, verifies the customer 4-digit OTP, and closes the trip.',
    captionTa:
      'டெலிவரி பார்ட்னர் பார்லரில் பார்சலைப் பெற்று, வாடிக்கையாளரின் 4-இலக்க OTP எண்ணைச் சரிபார்த்து பாதுகாப்பாக டெலிவரியை முடிக்கிறார்.',
    narration:
      'Chapter five. The delivery partner picks up the order on the mobile app, heads out for delivery, and enters the customer four-digit OTP for verified doorstep handover.',
    narrationTa:
      'பகுதி ஐந்து. டெலிவரி பார்ட்னர் மொபைல் ஆப் மூலம் பார்சலைப் பெற்று, வாடிக்கையாளர் வீட்டு வாசலில் நான்கு இலக்க ஓடிபி எண்ணை உள்ளிட்டு டெலிவரியை வெற்றிகரமாக முடிக்கிறார்.',
    startSec: 52,
    endSec: 65,
    targetRole: 'delivery',
    targetDevice: 'mobile',
    roleLabel: 'Delivery Partner App',
    accentColor: '#0F766E',
    imageUrl: '/src/assets/images/prod_argan_hair_elixir_1796449601411.jpg',
    highlights: [
      'Responsive Android App & Website dispatch console',
      'Live customer phone & parlour pickup coordinates',
      'Mandatory 4-digit OTP proof-of-delivery verification',
    ],
    flowMetrics: [
      {label: 'Trip Status', value: 'Delivered · Verified'},
      {label: 'Delivery OTP', value: '4821 Confirmed'},
      {label: 'COD / Fee', value: 'Auto-Reconciled'},
    ],
    animatedSteps: [
      'Confirm parcel pickup at Lumière Atelier',
      'Set status: Out for Delivery',
      'Verify Customer OTP 4821 -> Delivered',
    ],
  },
  {
    id: 'ch-withdraw',
    indexLabel: '06',
    title: 'Live Earnings & Bank / UPI Withdrawal',
    titleTa: 'நேரடி வருமானம் & வங்கி / UPI பணம் எடுத்தல்',
    subtitle: 'Instant Wallet Credit, Payout Request & Super Admin UTR Settlement',
    subtitleTa: 'வாலட் வரவு, UPI / வங்கி விண்ணப்பம் & சூப்பர் அட்மின் UTR செட்டில்மென்ட்',
    caption:
      'Delivery earnings credit straight to Withdrawable Balance. Partners request UPI or Bank payouts anytime, and Super Admin settles with a UTR reference.',
    captionTa:
      'டெலிவரி கட்டணம் உடனடியாக வாலட்டில் சேரும். பார்ட்னர் UPI அல்லது வங்கி கணக்கிற்கு பணம் எடுக்க விண்ணப்பிக்க, சூப்பர் அட்மின் UTR எண்ணுடன் பணத்தை அனுப்புகிறார்.',
    narration:
      'Chapter six. Completed delivery fees credit immediately to withdrawable balance. Partners request UPI or bank transfers, and Super Admin settles payouts with a verified UTR reference.',
    narrationTa:
      'பகுதி ஆறு. முடிந்த ஒவ்வொரு டெலிவரிக்கான கட்டணமும் உடனடியாக வாலட் இருப்பில் சேரும். டெலிவரி பார்ட்னர் யுபிஐ அல்லது வங்கி கணக்கிற்கு பணம் எடுக்கக் கோரிக்கை விட, சூப்பர் அட்மின் அதை அங்கீகரித்து பணத்தை அனுப்புகிறார்.',
    startSec: 65,
    endSec: 78,
    targetRole: 'delivery',
    targetDevice: 'desktop',
    roleLabel: 'Earnings & Admin Payouts',
    accentColor: '#16A34A',
    imageUrl: '/src/assets/images/prod_facial_roller_1796449602781.jpg',
    highlights: [
      'Withdrawable wallet updates on OTP completion',
      'UPI ID or Bank Account withdrawal form (min ₹100)',
      'Admin approves & generates UTR reference number',
    ],
    flowMetrics: [
      {label: 'Wallet Credit', value: '+₹95 Delivery Fee'},
      {label: 'Payout Request', value: '₹1,000 via UPI'},
      {label: 'Admin Status', value: 'Paid · UTR994812'},
    ],
    animatedSteps: [
      'Wallet balance credited after delivery',
      'Submit ₹1,000 UPI withdrawal request',
      'Super Admin marks Paid with UTR',
    ],
  },
];

function formatTime(sec: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, Math.floor(sec)));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function DemoVideoModal({
  open,
  onClose,
  onJumpToModule,
}: {
  open: boolean;
  onClose: () => void;
  onJumpToModule: (role: PortalRole, device: DeviceMode) => void;
}) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>('en');
  const [isExpanded, setIsExpanded] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const lastSpokenKeyRef = useRef<string | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  const activeChapterIndex = useMemo(() => {
    const idx = DEMO_CHAPTERS.findIndex(
      (c) => currentTime >= c.startSec && currentTime < c.endSec,
    );
    return idx === -1 ? DEMO_CHAPTERS.length - 1 : idx;
  }, [currentTime]);

  const activeChapter = DEMO_CHAPTERS[activeChapterIndex];
  const chapterElapsed = Math.max(0, currentTime - activeChapter.startSec);
  const chapterDuration = activeChapter.endSec - activeChapter.startSec;
  const chapterPct = Math.min(1, chapterElapsed / chapterDuration);
  const activeStepIdx = Math.min(
    activeChapter.animatedSteps.length - 1,
    Math.floor(chapterPct * activeChapter.animatedSteps.length),
  );

  // Stop speech cleanly on close / mute / pause
  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    if (!open) {
      stopSpeech();
      lastSpokenKeyRef.current = null;
      return;
    }
    setIsPlaying(true);
    setCurrentTime(0);
    lastFrameTimeRef.current = null;
  }, [open, stopSpeech]);

  // 60fps playback ticker
  useEffect(() => {
    if (!open || !isPlaying) {
      lastFrameTimeRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameTimeRef.current !== null) {
        const dt = (now - lastFrameTimeRef.current) / 1000;
        setCurrentTime((prev) => {
          const next = prev + dt * speed;
          if (next >= TOTAL_DURATION) {
            setIsPlaying(false);
            return TOTAL_DURATION;
          }
          return next;
        });
      }
      lastFrameTimeRef.current = now;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, isPlaying, speed]);

  // Voiceover narration synced per chapter & language (English or Tamil)
  useEffect(() => {
    if (!open || !voiceEnabled || !isPlaying) {
      stopSpeech();
      if (!voiceEnabled) lastSpokenKeyRef.current = null;
      return;
    }
    const spokenKey = `${activeChapter.id}:${voiceLang}`;
    if (lastSpokenKeyRef.current === spokenKey) return;
    lastSpokenKeyRef.current = spokenKey;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = voiceLang === 'ta' ? activeChapter.narrationTa : activeChapter.narration;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-IN';
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voiceLang === 'ta'
          ? voices.find((v) => v.lang.toLowerCase().startsWith('ta'))
          : voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (matchedVoice) {
        utter.voice = matchedVoice;
      }
      utter.rate = speed === 2 ? 1.32 : speed === 1.5 ? 1.15 : 1.0;
      utter.pitch = 1;
      window.speechSynthesis.speak(utter);
    }
  }, [open, voiceEnabled, voiceLang, isPlaying, activeChapter, speed, stopSpeech]);

  // Keyboard shortcuts while modal open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, stopSpeech]);

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.05, sec));
    lastSpokenKeyRef.current = null;
    setCurrentTime(clamped);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * TOTAL_DURATION);
  };

  const handleTogglePlay = () => {
    if (currentTime >= TOTAL_DURATION - 0.1) {
      lastSpokenKeyRef.current = null;
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  // Real HTML5 Canvas -> MediaRecorder WebM Export
  const handleDownloadWebm = async () => {
    if (exporting) return;
    if (typeof MediaRecorder === 'undefined') {
      setExportNote('Browser video recording is unavailable in this environment.');
      return;
    }

    setExporting(true);
    setExportProgress(0);
    setExportNote(null);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D unavailable');

      // Preload product photos safely
      const loadedImages = await Promise.all(
        DEMO_CHAPTERS.map(
          (ch) =>
            new Promise<HTMLImageElement | null>((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => resolve(img);
              img.onerror = () => resolve(null);
              img.src = resolveImageUrl(ch.imageUrl) || ch.imageUrl;
            }),
        ),
      );

      const mimeOptions = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const supportedMime = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: supportedMime,
        videoBitsPerSecond: 2_500_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const renderComplete = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, {type: supportedMime}));
        };
      });

      recorder.start(200);

      // Render ~2.2s per chapter (13.2s concise downloadable overview video)
      const secPerChapter = 2.2;
      const totalExportMs = DEMO_CHAPTERS.length * secPerChapter * 1000;
      const startTime = performance.now();

      const drawFrame = (now: number) => {
        const elapsedMs = now - startTime;
        const progress = Math.min(1, elapsedMs / totalExportMs);
        setExportProgress(Math.round(progress * 100));

        const chIdx = Math.min(
          DEMO_CHAPTERS.length - 1,
          Math.floor(progress * DEMO_CHAPTERS.length),
        );
        const ch = DEMO_CHAPTERS[chIdx];
        const chLocalProgress =
          progress * DEMO_CHAPTERS.length - chIdx;

        // Background
        ctx.fillStyle = '#151312';
        ctx.fillRect(0, 0, 1280, 720);

        // Soft accent band
        ctx.fillStyle = ch.accentColor;
        ctx.globalAlpha = 0.18;
        ctx.fillRect(0, 0, 1280, 720);
        ctx.globalAlpha = 1;

        // Top Bar
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, 0, 1280, 68);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 22px Georgia, serif';
        ctx.fillText('Velvet & Bloom', 48, 42);
        ctx.fillStyle = '#D6D3D1';
        ctx.font = '500 15px sans-serif';
        ctx.fillText(`Chapter ${ch.indexLabel} of 06  ·  ${ch.roleLabel}`, 250, 41);

        // Left Content Card
        const activeTitle = voiceLang === 'ta' ? ch.titleTa : ch.title;
        const activeSubtitle = voiceLang === 'ta' ? ch.subtitleTa : ch.subtitle;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 34px Georgia, serif';
        ctx.fillText(activeTitle.slice(0, 48), 48, 150);

        ctx.fillStyle = '#E7E5E4';
        ctx.font = '400 18px sans-serif';
        ctx.fillText(activeSubtitle.slice(0, 72), 48, 192);

        // Highlights
        ch.highlights.forEach((line, i) => {
          const y = 265 + i * 56;
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(48, y - 30, 640, 44);
          ctx.fillStyle = '#F43F5E';
          ctx.fillRect(48, y - 30, 6, 44);
          ctx.fillStyle = '#FAF8F6';
          ctx.font = '500 17px sans-serif';
          ctx.fillText(line, 70, y - 2);
        });

        // Metrics Strip
        ch.flowMetrics.forEach((m, i) => {
          const x = 48 + i * 218;
          ctx.fillStyle = 'rgba(255,255,255,0.07)';
          ctx.fillRect(x, 455, 204, 88);
          ctx.fillStyle = '#A8A29E';
          ctx.font = '500 13px sans-serif';
          ctx.fillText(m.label.toUpperCase(), x + 16, 486);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 18px monospace';
          ctx.fillText(m.value, x + 16, 520);
        });

        // Right Visual Frame
        const img = loadedImages[chIdx];
        ctx.fillStyle = '#292524';
        ctx.fillRect(740, 120, 492, 422);
        if (img) {
          ctx.drawImage(img, 740, 120, 492, 422);
        }
        // Subtle step overlay on right visual
        ctx.fillStyle = 'rgba(20,18,17,0.82)';
        ctx.fillRect(756, 470, 460, 56);
        const stepIndex = Math.min(
          ch.animatedSteps.length - 1,
          Math.floor(chLocalProgress * ch.animatedSteps.length),
        );
        ctx.fillStyle = '#FDA4AF';
        ctx.font = '600 13px sans-serif';
        ctx.fillText(`LIVE ACTION STEP ${stepIndex + 1}/3`, 772, 492);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '500 15px sans-serif';
        ctx.fillText(ch.animatedSteps[stepIndex], 772, 514);

        // Caption Bar + Timeline
        const activeCaption = voiceLang === 'ta' ? ch.captionTa : ch.caption;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 585, 1280, 135);
        ctx.fillStyle = '#FAF8F6';
        ctx.font = '400 18px sans-serif';
        ctx.fillText(activeCaption.slice(0, 92), 48, 632);
        if (activeCaption.length > 92) {
          ctx.fillText(activeCaption.slice(92), 48, 658);
        }

        // Progress Bar
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(48, 686, 1184, 6);
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(48, 686, Math.round(1184 * progress), 6);

        if (elapsedMs < totalExportMs) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
        }
      };

      requestAnimationFrame(drawFrame);
      const videoBlob = await renderComplete;
      const url = URL.createObjectURL(videoBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'velvet-and-bloom-full-demo.webm';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportNote('Downloaded velvet-and-bloom-full-demo.webm');
    } catch {
      setExportNote('Could not export video in this browser context.');
    } finally {
      setExporting(false);
    }
  };

  if (!open) return null;

  const progressPct = (currentTime / TOTAL_DURATION) * 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Velvet & Bloom Full System Demo Video"
    >
      <div
        className={`bg-[#141211] text-white border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-200 ${
          isExpanded ? 'w-full h-full max-w-none' : 'w-full max-w-5xl max-h-[94vh]'
        }`}
      >
        {/* Top Modal Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#1B1817] border-b border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0 flex items-center gap-3">
            <span className="font-serif text-sm sm:text-base font-semibold text-white whitespace-nowrap">
              Velvet & Bloom · Full Product Demo Video
            </span>
            <span className="hidden md:inline text-xs text-[#A8A29E] truncate">
              End-to-End Walkthrough · Customer, Seller, Super Admin & Delivery Partner
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadWebm}
              disabled={exporting}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? `Exporting ${exportProgress}%` : 'Download Video (.webm)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? 'Exit full view' : 'Expand player'}
              className="p-1.5 rounded-lg hover:bg-white/10 text-[#D6D3D1] hover:text-white cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="Close demo video"
              className="p-1.5 rounded-lg hover:bg-white/10 text-[#D6D3D1] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Stage (16:9 Cinema Frame) */}
        <div className="relative flex-1 overflow-y-auto bg-[#0F0D0C]">
          <div className="relative min-h-[380px] sm:min-h-[430px] p-5 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
            {/* Subtle chapter wash */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none transition-colors duration-500"
              style={{
                background: `radial-gradient(circle at 20% 20%, ${activeChapter.accentColor}, transparent 65%)`,
              }}
            />

            {/* Left Editorial Narrative & Live Action Steps */}
            <div className="relative z-10 lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#D6D3D1]">
                <span className="font-mono font-semibold text-[#FDA4AF]">
                  Chapter {activeChapter.indexLabel} / 06
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeChapter.roleLabel}</span>
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white leading-tight text-balance">
                  {voiceLang === 'ta' ? activeChapter.titleTa : activeChapter.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#D6D3D1] mt-1.5 leading-relaxed">
                  {voiceLang === 'ta' ? activeChapter.subtitleTa : activeChapter.subtitle}
                </p>
              </div>

              {/* Animated Simulated Action Sequence */}
              <div className="space-y-2 pt-1">
                {activeChapter.animatedSteps.map((stepText, idx) => {
                  const isDone = idx < activeStepIdx || currentTime >= activeChapter.endSec;
                  const isCurrent = idx === activeStepIdx && isPlaying;
                  return (
                    <div
                      key={stepText}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 transition-all duration-300 ${
                        isCurrent
                          ? 'bg-white/12 border-[#FB7185]/60 text-white translate-x-1'
                          : isDone
                            ? 'bg-white/6 border-white/10 text-[#E7E5E4]'
                            : 'bg-white/[0.03] border-white/10 text-[#A8A29E]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isDone || isCurrent ? 'text-[#FB7185]' : 'text-[#57534E]'
                          }`}
                        />
                        <span className="truncate font-medium">{stepText}</span>
                      </div>
                      <span className="font-mono text-[11px] text-[#A8A29E] shrink-0">
                        {isDone ? 'Completed' : isCurrent ? 'Playing' : 'Queued'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Live Metrics + Jump Action */}
              <div className="grid grid-cols-3 gap-2.5 pt-1 tabular-nums">
                {activeChapter.flowMetrics.map((m) => (
                  <div key={m.label} className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10">
                    <p className="text-[10px] uppercase tracking-wider text-[#A8A29E] truncate">{m.label}</p>
                    <p className="text-xs font-mono font-semibold text-white mt-0.5 truncate">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Animated Visual Mockup Card */}
            <div className="relative z-10 lg:col-span-5 flex flex-col gap-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-[#1C1917] shadow-2xl">
                <ProductVisual
                  imageUrl={activeChapter.imageUrl}
                  name={activeChapter.title}
                  className={`w-full h-full transition-transform duration-700 ${
                    isPlaying ? 'scale-[1.03]' : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                {/* Simulated Interactive Overlay inside Video Frame */}
                <div className="absolute bottom-3 left-3 right-3 bg-[#181615]/90 backdrop-blur-sm border border-white/15 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#FDA4AF]">{activeChapter.roleLabel}</span>
                    <span className="font-mono text-[#D6D3D1] tabular-nums">
                      Step {activeStepIdx + 1} of {activeChapter.animatedSteps.length}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-white">
                    {activeChapter.highlights[activeStepIdx] || activeChapter.highlights[0]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onJumpToModule(activeChapter.targetRole, activeChapter.targetDevice);
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Open {activeChapter.roleLabel} Live
              </button>
            </div>
          </div>

          {/* Synchronized Subtitle / Caption Scrim */}
          {showCaptions && (
            <div className="px-5 sm:px-8 pb-4">
              <div className="mx-auto max-w-3xl px-4 py-2.5 rounded-xl bg-black/80 border border-white/10 text-center space-y-1">
                <p className="text-xs sm:text-sm text-[#FAF8F6] leading-relaxed">
                  {voiceLang === 'ta' ? activeChapter.captionTa : activeChapter.caption}
                </p>
                {voiceLang === 'ta' && (
                  <p className="text-[11px] text-[#A8A29E]">{activeChapter.caption}</p>
                )}
              </div>
            </div>
          )}

          {exportNote && (
            <div className="px-5 sm:px-8 pb-3 text-center">
              <p className="text-xs text-[#FDA4AF]">{exportNote}</p>
            </div>
          )}
        </div>

        {/* Transport Controls + Seek Scrubber + Chapter Rail */}
        <div className="bg-[#181615] border-t border-white/10 px-4 sm:px-6 py-3.5 space-y-3">
          {/* Seekable Timeline Bar */}
          <div
            ref={scrubberRef}
            onClick={handleScrub}
            role="slider"
            aria-label="Video playback timeline"
            aria-valuemin={0}
            aria-valuemax={TOTAL_DURATION}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={0}
            className="relative h-2.5 bg-white/15 rounded-full cursor-pointer group"
          >
            <div
              className="absolute inset-y-0 left-0 bg-[#E11D48] rounded-full transition-all duration-75"
              style={{width: `${Math.min(100, progressPct)}%`}}
            />
            {DEMO_CHAPTERS.slice(1).map((c) => (
              <div
                key={c.id}
                style={{left: `${(c.startSec / TOTAL_DURATION) * 100}%`}}
                className="absolute top-0 bottom-0 w-0.5 bg-[#181615]/80 pointer-events-none"
              />
            ))}
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="px-3.5 py-1.5 rounded-lg bg-white text-[#181615] hover:bg-[#FAF8F6] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : currentTime >= TOTAL_DURATION - 0.1 ? 'Replay' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => seekTo(DEMO_CHAPTERS[Math.max(0, activeChapterIndex - 1)].startSec)}
                title="Previous chapter"
                className="p-2 rounded-lg hover:bg-white/10 text-[#D6D3D1] hover:text-white cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => seekTo(DEMO_CHAPTERS[Math.min(DEMO_CHAPTERS.length - 1, activeChapterIndex + 1)].startSec)}
                title="Next chapter"
                className="p-2 rounded-lg hover:bg-white/10 text-[#D6D3D1] hover:text-white cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  seekTo(0);
                  setIsPlaying(true);
                }}
                title="Restart video"
                className="p-2 rounded-lg hover:bg-white/10 text-[#D6D3D1] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <span className="ml-1 text-xs font-mono text-[#D6D3D1] tabular-nums">
                {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    lastSpokenKeyRef.current = null;
                    setVoiceLang('en');
                    setVoiceEnabled(true);
                  }}
                  className={`px-2.5 py-1 rounded-md cursor-pointer font-medium ${
                    voiceLang === 'en' ? 'bg-white text-[#181615]' : 'text-[#D6D3D1] hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lastSpokenKeyRef.current = null;
                    setVoiceLang('ta');
                    setVoiceEnabled(true);
                  }}
                  className={`px-2.5 py-1 rounded-md cursor-pointer font-medium ${
                    voiceLang === 'ta' ? 'bg-white text-[#181615]' : 'text-[#D6D3D1] hover:text-white'
                  }`}
                >
                  தமிழ்
                </button>
              </div>

              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                  voiceEnabled ? 'bg-[#881337] text-white' : 'bg-white/10 text-[#D6D3D1] hover:text-white'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{voiceEnabled ? (voiceLang === 'ta' ? 'தமிழ் Voice' : 'Voice On') : 'Voice Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                  showCaptions ? 'bg-white/20 text-white' : 'bg-white/10 text-[#D6D3D1] hover:text-white'
                }`}
              >
                <Subtitles className="w-3.5 h-3.5" />
                <span>CC</span>
              </button>

              <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-mono">
                {([1, 1.5, 2] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className={`px-2 py-1 rounded-md cursor-pointer ${
                      speed === rate ? 'bg-white text-[#181615] font-semibold' : 'text-[#D6D3D1]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Chapter Jump Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
            {DEMO_CHAPTERS.map((c, idx) => {
              const isCurrent = idx === activeChapterIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    seekTo(c.startSec);
                    setIsPlaying(true);
                  }}
                  className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#881337]/30 border-[#FB7185] text-white'
                      : 'bg-white/[0.04] border-white/10 text-[#D6D3D1] hover:bg-white/10'
                  }`}
                >
                  <p className="text-[10px] font-mono text-[#FDA4AF]">
                    {c.indexLabel} · {formatTime(c.startSec)}
                  </p>
                  <p className="text-[11px] font-medium truncate mt-0.5">{c.title}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
