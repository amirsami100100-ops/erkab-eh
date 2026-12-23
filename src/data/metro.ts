/**
 * قاعدة بيانات مترو أنفاق القاهرة الكبرى (الخطوط الثلاثة العاملة + المحطات التبادلية).
 * الإحداثيات تقريبية ومناسبة لعرض الخريطة وحساب أقرب محطة بالـ GPS.
 */

export type MetroLineId = 'L1' | 'L2' | 'L3';

export interface MetroStation {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  lines: MetroLineId[];
  isInterchange?: boolean;
  note?: string;
}

export interface MetroLine {
  id: MetroLineId;
  name: string;
  shortName: string;
  color: string;
  terminals: string;
  stationIds: string[];
  branches?: {
    id: string;
    name: string;
    junctionId: string;
    stationIds: string[];
  }[];
}

export const METRO_LINES: Record<MetroLineId, MetroLine> = {
  L1: {
    id: 'L1',
    name: 'الخط الأول (حلوان ↔ المرج الجديدة)',
    shortName: 'الخط ١',
    color: '#2563EB',
    terminals: 'حلوان — المرج الجديدة',
    stationIds: [
      'helwan',
      'ein_helwan',
      'helwan_univ',
      'wadi_hof',
      'hadayek_helwan',
      'el_maasara',
      'tora_cement',
      'kotsika',
      'tora_balad',
      'thakanat_maadi',
      'maadi',
      'hadayek_maadi',
      'dar_el_salam',
      'el_zahraa',
      'mar_girgis',
      'el_malek_el_saleh',
      'sayeda_zeinab',
      'saad_zaghloul',
      'sadat',
      'nasser',
      'orabi',
      'al_shohadaa',
      'ghamra',
      'el_demerdash',
      'manshiet_el_sadr',
      'kobri_el_qobba',
      'hammamat_el_qobba',
      'saray_el_qobba',
      'hadayek_el_zaytoun',
      'helmeyet_el_zaytoun',
      'el_matareya',
      'ein_shams',
      'ezbet_el_nakhl',
      'el_marg',
      'new_el_marg',
    ],
  },
  L2: {
    id: 'L2',
    name: 'الخط الثاني (شبرا الخيمة ↔ المنيب)',
    shortName: 'الخط ٢',
    color: '#EA580C',
    terminals: 'شبرا الخيمة — المنيب',
    stationIds: [
      'shubra_el_kheima',
      'kolleyet_el_zeraa',
      'el_mezallat',
      'el_khalafawi',
      'st_teresa',
      'rod_el_farag',
      'masara',
      'al_shohadaa',
      'attaba',
      'mohamed_naguib',
      'sadat',
      'opera',
      'dokki',
      'bohooth',
      'cairo_univ',
      'faisal',
      'giza',
      'omm_el_masryeen',
      'saqiyet_mekki',
      'el_moneib',
    ],
  },
  L3: {
    id: 'L3',
    name: 'الخط الثالث (عدلي منصور ↔ روض الفرج / جامعة القاهرة)',
    shortName: 'الخط ٣',
    color: '#16A34A',
    terminals: 'عدلي منصور — محور روض الفرج / جامعة القاهرة',
    stationIds: [
      'adly_mansour',
      'el_haykestep',
      'omar_ibn_el_khattab',
      'qobaa',
      'hisham_barakat',
      'el_nozha',
      'nadi_el_shams',
      'alf_maskan',
      'heliopolis',
      'haroun',
      'al_ahram',
      'kolleyet_el_banat',
      'stadium',
      'fair_zone',
      'abbasiya',
      'abdou_pasha',
      'el_geish',
      'bab_el_shaariya',
      'attaba',
      'nasser',
      'maspero',
      'safaa_hegazy',
      'kit_kat',
    ],
    branches: [
      {
        id: 'L3_north',
        name: 'فرع محور روض الفرج',
        junctionId: 'kit_kat',
        stationIds: [
          'sudan',
          'imbaba',
          'el_bohi',
          'el_qawmeya',
          'ring_road',
          'rod_el_farag_corridor',
        ],
      },
      {
        id: 'L3_south',
        name: 'فرع جامعة القاهرة',
        junctionId: 'kit_kat',
        stationIds: [
          'tawfikia',
          'wadi_el_nile',
          'gameat_el_dewal',
          'bulaq_el_dakrour',
          'cairo_univ',
        ],
      },
    ],
  },
};

export const METRO_STATIONS: Record<string, MetroStation> = {
  // === الخط الأول ===
  helwan: { id: 'helwan', name: 'حلوان', area: 'حلوان', lat: 29.8490, lng: 31.3342, lines: ['L1'] },
  ein_helwan: { id: 'ein_helwan', name: 'عين حلوان', area: 'حلوان', lat: 29.8627, lng: 31.3250, lines: ['L1'] },
  helwan_univ: { id: 'helwan_univ', name: 'جامعة حلوان (العاصمة)', area: 'حلوان', lat: 29.8690, lng: 31.3203, lines: ['L1'] },
  wadi_hof: { id: 'wadi_hof', name: 'وادي حوف', area: 'حلوان', lat: 29.8794, lng: 31.3133, lines: ['L1'] },
  hadayek_helwan: { id: 'hadayek_helwan', name: 'حدائق حلوان', area: 'حلوان', lat: 29.8972, lng: 31.3041, lines: ['L1'] },
  el_maasara: { id: 'el_maasara', name: 'المعصرة', area: 'المعصرة', lat: 29.9061, lng: 31.2997, lines: ['L1'] },
  tora_cement: { id: 'tora_cement', name: 'طرة الأسمنت', area: 'طرة', lat: 29.9260, lng: 31.2875, lines: ['L1'] },
  kotsika: { id: 'kotsika', name: 'كوتسيكا', area: 'طرة', lat: 29.9362, lng: 31.2818, lines: ['L1'] },
  tora_balad: { id: 'tora_balad', name: 'طرة البلد', area: 'طرة', lat: 29.9467, lng: 31.2735, lines: ['L1'] },
  thakanat_maadi: { id: 'thakanat_maadi', name: 'ثكنات المعادي', area: 'المعادي', lat: 29.9533, lng: 31.2630, lines: ['L1'] },
  maadi: { id: 'maadi', name: 'المعادي', area: 'المعادي', lat: 29.9603, lng: 31.2581, lines: ['L1'], note: 'قريبة من شارع 9 ومحطة أوتوبيسات المعادي' },
  hadayek_maadi: { id: 'hadayek_maadi', name: 'حدائق المعادي', area: 'المعادي', lat: 29.9701, lng: 31.2506, lines: ['L1'] },
  dar_el_salam: { id: 'dar_el_salam', name: 'دار السلام', area: 'دار السلام', lat: 29.9821, lng: 31.2422, lines: ['L1'] },
  el_zahraa: { id: 'el_zahraa', name: 'الزهراء', area: 'مصر القديمة', lat: 29.9955, lng: 31.2312, lines: ['L1'] },
  mar_girgis: { id: 'mar_girgis', name: 'مار جرجس', area: 'مصر القديمة', lat: 30.0061, lng: 31.2297, lines: ['L1'], note: 'مجمع الأديان والكنيسة المعلقة' },
  el_malek_el_saleh: { id: 'el_malek_el_saleh', name: 'الملك الصالح', area: 'مصر القديمة', lat: 30.0177, lng: 31.2309, lines: ['L1'] },
  sayeda_zeinab: { id: 'sayeda_zeinab', name: 'السيدة زينب', area: 'السيدة زينب', lat: 30.0293, lng: 31.2353, lines: ['L1'] },
  saad_zaghloul: { id: 'saad_zaghloul', name: 'سعد زغلول', area: 'وسط البلد', lat: 30.0367, lng: 31.2381, lines: ['L1'] },
  sadat: {
    id: 'sadat',
    name: 'أنور السادات',
    area: 'التحرير',
    lat: 30.0444,
    lng: 31.2357,
    lines: ['L1', 'L2'],
    isInterchange: true,
    note: 'تبادلية بين الخط ١ و٢ — ميدان التحرير والمتحف المصري',
  },
  nasser: {
    id: 'nasser',
    name: 'جمال عبد الناصر',
    area: 'وسط البلد',
    lat: 30.0536,
    lng: 31.2388,
    lines: ['L1', 'L3'],
    isInterchange: true,
    note: 'تبادلية بين الخط ١ و٣ — شارع 26 يوليو',
  },
  orabi: { id: 'orabi', name: 'أحمد عرابي', area: 'وسط البلد', lat: 30.0575, lng: 31.2423, lines: ['L1'] },
  al_shohadaa: {
    id: 'al_shohadaa',
    name: 'الشهداء (رمسيس)',
    area: 'رمسيس',
    lat: 30.0619,
    lng: 31.2461,
    lines: ['L1', 'L2'],
    isInterchange: true,
    note: 'تبادلية بين الخط ١ و٢ — ميدان رمسيس ومحطة مصر',
  },
  ghamra: { id: 'ghamra', name: 'غمرة', area: 'العباسية / غمرة', lat: 30.0689, lng: 31.2647, lines: ['L1'] },
  el_demerdash: { id: 'el_demerdash', name: 'الدمرداش', area: 'العباسية', lat: 30.0773, lng: 31.2778, lines: ['L1'] },
  manshiet_el_sadr: { id: 'manshiet_el_sadr', name: 'منشية الصدر', area: 'حدائق القبة', lat: 30.0823, lng: 31.2877, lines: ['L1'] },
  kobri_el_qobba: { id: 'kobri_el_qobba', name: 'كوبري القبة', area: 'مصر الجديدة / القبة', lat: 30.0870, lng: 31.2940, lines: ['L1'] },
  hammamat_el_qobba: { id: 'hammamat_el_qobba', name: 'حمامات القبة', area: 'القبة', lat: 30.0904, lng: 31.2988, lines: ['L1'] },
  saray_el_qobba: { id: 'saray_el_qobba', name: 'سراي القبة', area: 'مصر الجديدة / القبة', lat: 30.0981, lng: 31.3045, lines: ['L1'] },
  hadayek_el_zaytoun: { id: 'hadayek_el_zaytoun', name: 'حدائق الزيتون', area: 'الزيتون', lat: 30.1056, lng: 31.3105, lines: ['L1'] },
  helmeyet_el_zaytoun: { id: 'helmeyet_el_zaytoun', name: 'حلمية الزيتون', area: 'الزيتون', lat: 30.1145, lng: 31.3140, lines: ['L1'] },
  el_matareya: { id: 'el_matareya', name: 'المطرية', area: 'المطرية', lat: 30.1213, lng: 31.3140, lines: ['L1'] },
  ein_shams: { id: 'ein_shams', name: 'عين شمس', area: 'عين شمس', lat: 30.1310, lng: 31.3190, lines: ['L1'] },
  ezbet_el_nakhl: { id: 'ezbet_el_nakhl', name: 'عزبة النخل', area: 'عين شمس / المرج', lat: 30.1394, lng: 31.3245, lines: ['L1'] },
  el_marg: { id: 'el_marg', name: 'المرج', area: 'المرج', lat: 30.1521, lng: 31.3357, lines: ['L1'] },
  new_el_marg: { id: 'new_el_marg', name: 'المرج الجديدة', area: 'المرج', lat: 30.1636, lng: 31.3383, lines: ['L1'] },

  // === الخط الثاني ===
  shubra_el_kheima: { id: 'shubra_el_kheima', name: 'شبرا الخيمة', area: 'شبرا الخيمة', lat: 30.1225, lng: 31.2446, lines: ['L2'], note: 'موقف شبرا الخيمة والأقاليم' },
  kolleyet_el_zeraa: { id: 'kolleyet_el_zeraa', name: 'كلية الزراعة', area: 'شبرا', lat: 30.1139, lng: 31.2485, lines: ['L2'] },
  el_mezallat: { id: 'el_mezallat', name: 'المظلات', area: 'شبرا', lat: 30.1048, lng: 31.2458, lines: ['L2'] },
  el_khalafawi: { id: 'el_khalafawi', name: 'الخلفاوي', area: 'شبرا', lat: 30.0981, lng: 31.2453, lines: ['L2'] },
  st_teresa: { id: 'st_teresa', name: 'سانت تريزا', area: 'شبرا', lat: 30.0882, lng: 31.2455, lines: ['L2'] },
  rod_el_farag: { id: 'rod_el_farag', name: 'روض الفرج', area: 'شبرا', lat: 30.0806, lng: 31.2455, lines: ['L2'] },
  masara: { id: 'masara', name: 'مسرة', area: 'شبرا', lat: 30.0711, lng: 31.2451, lines: ['L2'] },
  attaba: {
    id: 'attaba',
    name: 'العتبة',
    area: 'وسط البلد / العتبة',
    lat: 30.0525,
    lng: 31.2468,
    lines: ['L2', 'L3'],
    isInterchange: true,
    note: 'تبادلية بين الخط ٢ و٣ — قريبة من وسط البلد والموسكي',
  },
  mohamed_naguib: { id: 'mohamed_naguib', name: 'محمد نجيب', area: 'وسط البلد', lat: 30.0453, lng: 31.2442, lines: ['L2'] },
  opera: { id: 'opera', name: 'الأوبرا', area: 'الزمالك / الجزيرة', lat: 30.0421, lng: 31.2249, lines: ['L2'], note: 'دار الأوبرا ومدخل الزمالك' },
  dokki: { id: 'dokki', name: 'الدقي', area: 'الدقي', lat: 30.0384, lng: 31.2121, lines: ['L2'] },
  bohooth: { id: 'bohooth', name: 'البحوث', area: 'الدقي / المهندسين', lat: 30.0358, lng: 31.2002, lines: ['L2'] },
  cairo_univ: {
    id: 'cairo_univ',
    name: 'جامعة القاهرة',
    area: 'الجيزة / الدقي',
    lat: 30.0261,
    lng: 31.2011,
    lines: ['L2', 'L3'],
    isInterchange: true,
    note: 'تبادلية بين الخط ٢ وفرع الخط ٣ الجنوبي',
  },
  faisal: { id: 'faisal', name: 'فيصل', area: 'فيصل', lat: 30.0173, lng: 31.2040, lines: ['L2'] },
  giza: { id: 'giza', name: 'الجيزة', area: 'ميدان الجيزة', lat: 30.0106, lng: 31.2070, lines: ['L2'], note: 'بجوار محطة قطار الجيزة ومواقف الهرم وأكتوبر' },
  omm_el_masryeen: { id: 'omm_el_masryeen', name: 'أم المصريين', area: 'الجيزة', lat: 30.0052, lng: 31.2080, lines: ['L2'] },
  saqiyet_mekki: { id: 'saqiyet_mekki', name: 'ساقية مكي', area: 'الجيزة', lat: 29.9956, lng: 31.2087, lines: ['L2'] },
  el_moneib: { id: 'el_moneib', name: 'المنيب', area: 'المنيب', lat: 29.9814, lng: 31.2122, lines: ['L2'], note: 'موقف المنيب الدائري والصعيد' },

  // === الخط الثالث (المحور الرئيسي) ===
  adly_mansour: {
    id: 'adly_mansour',
    name: 'عدلي منصور',
    area: 'السلام',
    lat: 30.1469,
    lng: 31.4214,
    lines: ['L3'],
    note: 'محطة تبادلية مع LRT، BRT للمطار، والسوبر جيت',
  },
  el_haykestep: { id: 'el_haykestep', name: 'الهايكستب', area: 'السلام / النزهة', lat: 30.1436, lng: 31.4048, lines: ['L3'] },
  omar_ibn_el_khattab: { id: 'omar_ibn_el_khattab', name: 'عمر بن الخطاب', area: 'النزهة', lat: 30.1404, lng: 31.3942, lines: ['L3'] },
  qobaa: { id: 'qobaa', name: 'قباء', area: 'النزهة', lat: 30.1348, lng: 31.3838, lines: ['L3'] },
  hisham_barakat: { id: 'hisham_barakat', name: 'هشام بركات', area: 'النزهة', lat: 30.1310, lng: 31.3728, lines: ['L3'] },
  el_nozha: { id: 'el_nozha', name: 'النزهة', area: 'النزهة', lat: 30.1282, lng: 31.3601, lines: ['L3'] },
  nadi_el_shams: { id: 'nadi_el_shams', name: 'نادي الشمس', area: 'مصر الجديدة', lat: 30.1223, lng: 31.3439, lines: ['L3'] },
  alf_maskan: { id: 'alf_maskan', name: 'ألف مسكن', area: 'مصر الجديدة / عين شمس', lat: 30.1181, lng: 31.3396, lines: ['L3'] },
  heliopolis: { id: 'heliopolis', name: 'هليوبوليس', area: 'مصر الجديدة', lat: 30.1082, lng: 31.3381, lines: ['L3'] },
  haroun: { id: 'haroun', name: 'هارون', area: 'مصر الجديدة', lat: 30.1011, lng: 31.3328, lines: ['L3'] },
  al_ahram: { id: 'al_ahram', name: 'الأهرام', area: 'مصر الجديدة / الكوربة', lat: 30.0914, lng: 31.3264, lines: ['L3'] },
  kolleyet_el_banat: { id: 'kolleyet_el_banat', name: 'كلية البنات', area: 'مصر الجديدة', lat: 30.0837, lng: 31.3291, lines: ['L3'] },
  stadium: { id: 'stadium', name: 'الاستاد', area: 'مدينة نصر', lat: 30.0729, lng: 31.3171, lines: ['L3'], note: 'استاد القاهرة — قريبة من طريق النصر ومدينة نصر' },
  fair_zone: { id: 'fair_zone', name: 'أرض المعارض', area: 'مدينة نصر', lat: 30.0734, lng: 31.3009, lines: ['L3'] },
  abbasiya: { id: 'abbasiya', name: 'العباسية', area: 'العباسية', lat: 30.0720, lng: 31.2837, lines: ['L3'], note: 'قريبة من جامعة عين شمس وموقف العباسية' },
  abdou_pasha: { id: 'abdou_pasha', name: 'عبده باشا', area: 'العباسية', lat: 30.0648, lng: 31.2749, lines: ['L3'] },
  el_geish: { id: 'el_geish', name: 'الجيش', area: 'الظاهر / العباسية', lat: 30.0619, lng: 31.2669, lines: ['L3'] },
  bab_el_shaariya: { id: 'bab_el_shaariya', name: 'باب الشعرية', area: 'باب الشعرية', lat: 30.0540, lng: 31.2560, lines: ['L3'] },
  maspero: { id: 'maspero', name: 'ماسبيرو', area: 'وسط البلد / كورنيش النيل', lat: 30.0556, lng: 31.2320, lines: ['L3'] },
  safaa_hegazy: { id: 'safaa_hegazy', name: 'صفاء حجازي (الزمالك)', area: 'الزمالك', lat: 30.0626, lng: 31.2225, lines: ['L3'] },
  kit_kat: {
    id: 'kit_kat',
    name: 'الكيت كات',
    area: 'إمبابة / العجوزة',
    lat: 30.0666,
    lng: 31.2131,
    lines: ['L3'],
    note: 'محطة تفرّع الخط الثالث (فرع روض الفرج / فرع جامعة القاهرة)',
  },

  // === الخط الثالث (فرع محور روض الفرج) ===
  sudan: { id: 'sudan', name: 'السودان', area: 'إمبابة / المهندسين', lat: 30.0695, lng: 31.2044, lines: ['L3'] },
  imbaba: { id: 'imbaba', name: 'إمبابة', area: 'إمبابة', lat: 30.0761, lng: 31.2072, lines: ['L3'] },
  el_bohi: { id: 'el_bohi', name: 'البوهي', area: 'إمبابة', lat: 30.0823, lng: 31.2105, lines: ['L3'] },
  el_qawmeya: { id: 'el_qawmeya', name: 'القومية العربية', area: 'إمبابة / الوراق', lat: 30.0933, lng: 31.2089, lines: ['L3'] },
  ring_road: { id: 'ring_road', name: 'الطريق الدائري', area: 'الطريق الدائري', lat: 30.0964, lng: 31.1997, lines: ['L3'] },
  rod_el_farag_corridor: { id: 'rod_el_farag_corridor', name: 'محور روض الفرج', area: 'شمال الجيزة', lat: 30.1018, lng: 31.1842, lines: ['L3'] },

  // === الخط الثالث (فرع جامعة القاهرة) ===
  tawfikia: { id: 'tawfikia', name: 'التوفيقية', area: 'المهندسين', lat: 30.0652, lng: 31.2022, lines: ['L3'] },
  wadi_el_nile: { id: 'wadi_el_nile', name: 'وادي النيل', area: 'المهندسين', lat: 30.0585, lng: 31.2012, lines: ['L3'] },
  gameat_el_dewal: { id: 'gameat_el_dewal', name: 'جامعة الدول العربية', area: 'المهندسين', lat: 30.0507, lng: 31.1999, lines: ['L3'] },
  bulaq_el_dakrour: { id: 'bulaq_el_dakrour', name: 'بولاق الدكرور', area: 'بولاق الدكرور', lat: 30.0365, lng: 31.1965, lines: ['L3'] },
};

export const METRO_STATION_LIST: MetroStation[] = Object.values(METRO_STATIONS);
export const INTERCHANGE_STATIONS = METRO_STATION_LIST.filter((s) => s.isInterchange);
