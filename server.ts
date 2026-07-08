import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import { getFestivalsForDay, getMonthFestivalsList } from './data/festivals.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Dynamic import for swisseph native module
let swe: any = null;
try {
  swe = require('swisseph');
  console.log('Swiss Ephemeris native C-bindings loaded successfully.');
} catch (e) {
  console.warn('Swiss Ephemeris native C-bindings could not be loaded. Falling back to Pure JS High-Precision Astronomical Engine.');
}

// -------------------------------------------------------------------------
// PURE JS ASTRONOMICAL ENGINE FALLBACK (Meeus' Algorithms & Perturbations)
// -------------------------------------------------------------------------

const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
];

const NAKSHATRA_NAMES = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha',
  'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
  'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
  'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana',
  'Atiganda', 'Sukarman', 'Dhriti', 'Shula', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma',
  'Indra', 'Vaidhriti'
];

const KARANA_NAMES = [
  'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja',
  'Vanija', 'Vishti', 'Kintughna', 'Shakuni', 'Chatushpada', 'Naga'
];

const VARA_NAMES = [
  'Ravivara', 'Somavara', 'Mangalavara', 'Budhavara',
  'Guruvara', 'Shukravara', 'Shanivara'
];

const VARA_ENGLISH = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

const HINDU_MONTHS = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha',
  'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika',
  'Margashirsha', 'Pausha', 'Magha', 'Phalguna'
];

/**
 * Calculates Julian Day number (Meeus algorithm)
 */
function getJulianDay(year: number, month: number, day: number, hour: number = 6.0): number {
  let y = year;
  let m = month;
  if (month <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5 + hour / 24.0;
}

/**
 * High-precision calculation of Sun and Moon longitudes in Pure JS
 */
function calculatePositionsJS(jd: number) {
  const T = (jd - 2451545.0) / 36525;
  const Ayanamsa = 23.85 + 1.396971278 * T + 0.0003086 * T * T; // Lahiri Ayanamsha

  // 1. SUN LONGITUDE (Tropical)
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const M_rad = (M * Math.PI) / 180;
  
  // Sun Equation of Center
  const C = (1.914602 - 0.004817 * T) * Math.sin(M_rad) + 0.019993 * Math.sin(2 * M_rad) + 0.000289 * Math.sin(3 * M_rad);
  const sunLongTropical = (L0 + C) % 360;
  const sunLongSidereal = (sunLongTropical - Ayanamsa + 360) % 360;

  // 2. MOON LONGITUDE (Tropical with primary perturbations)
  const LP = 218.316447 + 481267.881234 * T;
  const D = 297.850192 + 445267.111403 * T;
  const M_prime = 134.963396 + 477198.867505 * T;
  const F = 93.272095 + 483202.017538 * T;

  const D_rad = (D * Math.PI) / 180;
  const MP_rad = (M_prime * Math.PI) / 180;
  const F_rad = (F * Math.PI) / 180;

  // Primary perturbation equations in longitude
  const deltaLong = 6.289 * Math.sin(MP_rad) 
                    + 1.274 * Math.sin(2 * D_rad - MP_rad) 
                    + 0.658 * Math.sin(2 * D_rad) 
                    + 0.214 * Math.sin(2 * MP_rad)
                    - 0.186 * Math.sin(M_rad) 
                    - 0.114 * Math.sin(2 * F_rad) 
                    + 0.058 * Math.sin(2 * D_rad - 2 * MP_rad)
                    + 0.057 * Math.sin(2 * D_rad - M_rad - MP_rad);

  const moonLongTropical = (LP + deltaLong) % 360;
  const moonLongSidereal = (moonLongTropical - Ayanamsa + 360) % 360;

  return {
    sunLong: sunLongSidereal,
    moonLong: moonLongSidereal,
    sunLongTropical,
    ayanamsa: Ayanamsa
  };
}

/**
 * Calculates high-precision Sunrise & Sunset times in Pure JS
 */
function calculateRiseSetJS(jd: number, lat: number, lon: number, tz: number) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T;
  const M = 357.52911 + 35999.05029 * T;
  const M_rad = (M * Math.PI) / 180;
  const C = 1.914602 * Math.sin(M_rad) + 0.019993 * Math.sin(2 * M_rad);
  const sunLongTropical = (L0 + C) % 360;

  // Obliquity of ecliptic
  const eps = 23.439291 - 0.01300416 * T;
  const eps_rad = (eps * Math.PI) / 180;
  const sunLong_rad = (sunLongTropical * Math.PI) / 180;

  // Sun declination
  const declination = Math.asin(Math.sin(eps_rad) * Math.sin(sunLong_rad));

  // Hour angle for sunrise/sunset (altitude = -0.8333 degrees)
  const h0_rad = (-0.8333 * Math.PI) / 180;
  const lat_rad = (lat * Math.PI) / 180;

  const cosH = (Math.sin(h0_rad) - Math.sin(lat_rad) * Math.sin(declination)) / 
                (Math.cos(lat_rad) * Math.cos(declination));

  let H = Math.PI / 2; // Default fallback (6 AM/PM)
  if (cosH >= -1 && cosH <= 1) {
    H = Math.acos(cosH);
  }

  // Equation of Time in minutes
  const B = (360 / 365) * ((jd - 2451545.0) % 365 - 81);
  const B_rad = (B * Math.PI) / 180;
  const EoT = 9.87 * Math.sin(2 * B_rad) - 7.53 * Math.cos(B_rad) - 1.5 * Math.sin(B_rad);

  // Apparent Solar Noon in Local Time
  const noonUT = 12.0 - lon / 15.0 - EoT / 60.0;
  const noonLocal = (noonUT + tz + 24) % 24;

  const diffHours = (H * 180 / Math.PI) / 15.0;

  const sunrise = (noonLocal - diffHours + 24) % 24;
  const sunset = (noonLocal + diffHours + 24) % 24;

  const formatDecimalTime = (decimalTime: number): string => {
    const hours = Math.floor(decimalTime);
    const minutes = Math.floor((decimalTime - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  return {
    sunrise: formatDecimalTime(sunrise),
    sunset: formatDecimalTime(sunset),
    sunriseDecimal: sunrise,
    sunsetDecimal: sunset,
    noonDecimal: noonLocal
  };
}

// -------------------------------------------------------------------------
// CORE PANCHANG SOLVER
// -------------------------------------------------------------------------

interface PanchangParams {
  year: number;
  month: number;
  day: number;
  lat: number;
  lon: number;
  tz: number;
}

function calculatePanchangData({ year, month, day, lat, lon, tz }: PanchangParams) {
  const jd = getJulianDay(year, month, day, 6.0); // Daily computed at morning 6 AM
  
  let sunLong = 0;
  let moonLong = 0;
  let ayanamsa = 23.96;

  // 1. Calculate positions using Swiss Ephemeris or Fallback
  if (swe) {
    // Set Lahiri Ayanamsha in native library
    swe.swe_set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
    
    const sunResult = swe.swe_calc_ut(jd, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
    const moonResult = swe.swe_calc_ut(jd, swe.SE_MOON, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
    
    sunLong = sunResult.longitude;
    moonLong = moonResult.longitude;
    ayanamsa = swe.swe_get_ayanamsa_ut(jd);
  } else {
    // Pure JS high-precision engine fallback
    const pos = calculatePositionsJS(jd);
    sunLong = pos.sunLong;
    moonLong = pos.moonLong;
    ayanamsa = pos.ayanamsa;
  }

  // 2. Solve Panchang elements
  // TITHI
  const diff = (moonLong - sunLong + 360) % 360;
  const tithiIndex = Math.floor(diff / 12);
  const tithiName = TITHI_NAMES[tithiIndex];
  const paksha = tithiIndex < 15 ? 'Shukla' : 'Krishna';

  // NAKSHATRA
  const nakshatraIndex = Math.floor(moonLong / (360 / 27));
  const nakshatraName = NAKSHATRA_NAMES[nakshatraIndex];

  // YOGA
  const yogaLongitude = (sunLong + moonLong) % 360;
  const yogaIndex = Math.floor(yogaLongitude / (360 / 27));
  const yogaName = YOGA_NAMES[yogaIndex];

  // KARANA
  let karanaIndex = 0;
  const kHalf = Math.floor(diff / 6); // 0 to 59
  if (kHalf === 0) {
    karanaIndex = 7; // Kintughna
  } else if (kHalf >= 57) {
    karanaIndex = 8 + (kHalf - 57); // Shakuni (8), Chatushpada (9), Naga (10)
  } else {
    karanaIndex = (kHalf - 1) % 7; // Bava, Balava, Kaulava...
  }
  const karanaName = KARANA_NAMES[karanaIndex];

  // WEEKDAY
  const tempDate = new Date(year, month - 1, day);
  const weekday = tempDate.getDay();
  const varaName = VARA_NAMES[weekday];
  const varaEnglish = VARA_ENGLISH[weekday];

  // 3. SUNRISE / SUNSET
  const riseSet = calculateRiseSetJS(jd, lat, lon, tz);

  // 4. HINDU MONTH (based on Sun longitude relative to Lahiri zodiac)
  // Mesha = 0°, Solar month starts at Vaishakha
  const sunSidereal = (sunLong - ayanamsa + 360) % 360;
  const monthIdx = Math.floor(sunSidereal / 30);
  const solarToLunarMonths = [
    'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana',
    'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha',
    'Pausha', 'Magha', 'Phalguna', 'Chaitra'
  ];
  let hinduMonth = solarToLunarMonths[monthIdx];

  // Adjust month name specifically for Purnimanta month systems if Krishna Paksha
  // (Purnimanta month starts 15 days earlier on Purnima)
  // Let's provide standard Amanta/Purnimanta compatibility description
  const hinduMonthPurnimanta = paksha === 'Krishna' 
    ? solarToLunarMonths[(monthIdx + 1) % 12] 
    : hinduMonth;

  // 5. VIKRAMA SAMVAT
  // 57 year offset from April (Chaitra Shukla Pratipada)
  const isAfterNewYear = month > 4 || (month === 4 && day >= 10);
  const vikramaSamvat = isAfterNewYear ? year + 57 : year + 56;

  // 6. RAHU KALA & GULIKA KALA (sunrise to sunset divided into 8 equal parts)
  const dayDuration = riseSet.sunsetDecimal - riseSet.sunriseDecimal;
  const partDuration = dayDuration / 8;

  // Rahu order: Sun=8, Mon=2, Tue=7, Wed=5, Thu=6, Fri=4, Sat=3
  const rahuPartOrder = [8, 2, 7, 5, 6, 4, 3]; // Indexed by getDay()
  const rahuPart = rahuPartOrder[weekday];
  const rahuStart = riseSet.sunriseDecimal + (rahuPart - 1) * partDuration;
  const rahuEnd = riseSet.sunriseDecimal + rahuPart * partDuration;

  // Gulika order: Sun=6, Mon=4, Tue=3, Wed=2, Thu=5, Fri=7, Sat=8
  const gulikaPartOrder = [6, 4, 3, 2, 5, 7, 8];
  const gulikaPart = gulikaPartOrder[weekday];
  const gulikaStart = riseSet.sunriseDecimal + (gulikaPart - 1) * partDuration;
  const gulikaEnd = riseSet.sunriseDecimal + gulikaPart * partDuration;

  // Helper to format hours to HH:MM string
  const formatHourString = (decHrs: number): string => {
    const hours = Math.floor(decHrs);
    const mins = Math.floor((decHrs - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };

  // 7. ABHIJIT MUHURAT (centered around solar noon, approx 48 mins)
  const abhijitStart = riseSet.noonDecimal - 24 / 60;
  const abhijitEnd = riseSet.noonDecimal + 24 / 60;

  // 8. CHOGHADIYA (8 parts of Day, 8 parts of Night)
  const dayChoghadiyaNames = [
    // Sun
    ['Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg'],
    // Mon
    ['Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita'],
    // Tue
    ['Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga'],
    // Wed
    ['Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha'],
    // Thu
    ['Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh'],
    // Fri
    ['Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara'],
    // Sat
    ['Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala']
  ][weekday];

  // Night Choghadiya starts on the 5th step of day Choghadiya
  const nightChoghadiyaNames = [
    // Sun
    ['Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh'],
    // Mon
    ['Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara'],
    // Tue
    ['Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala'],
    // Wed
    ['Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg'],
    // Thu
    ['Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha', 'Amrita'],
    // Fri
    ['Roga', 'Udveg', 'Chara', 'Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga'],
    // Sat
    ['Labha', 'Amrita', 'Kaala', 'Shubh', 'Roga', 'Udveg', 'Chara', 'Labha']
  ][weekday];

  const choghadiyaDay = dayChoghadiyaNames.map((name, i) => {
    const start = riseSet.sunriseDecimal + i * partDuration;
    const end = riseSet.sunriseDecimal + (i + 1) * partDuration;
    return { name, start: formatHourString(start), end: formatHourString(end) };
  });

  const nightDuration = 24 - dayDuration;
  const nightPartDuration = nightDuration / 8;
  const choghadiyaNight = nightChoghadiyaNames.map((name, i) => {
    const start = riseSet.sunsetDecimal + i * nightPartDuration;
    const end = riseSet.sunsetDecimal + (i + 1) * nightPartDuration;
    return { name, start: formatHourString(start % 24), end: formatHourString(end % 24) };
  });

  // 9. DETECT FESTIVALS
  const activeFestivals = getFestivalsForDay(hinduMonth, tithiName, paksha);

  const formattedMonthStr = `${tempDate.toLocaleString('default', { weekday: 'long' })}, ${tempDate.toLocaleString('default', { month: 'long' })} ${day}, ${year}`;

  return {
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    gregorianDate: formattedMonthStr,
    vikramaSamvat,
    hinduMonth,
    hinduMonthPurnimanta,
    paksha,
    tithi: {
      name: tithiName,
      number: tithiIndex + 1,
      paksha,
      symbol: paksha === 'Shukla' ? 'S' : 'K'
    },
    nakshatra: {
      name: nakshatraName,
      number: nakshatraIndex + 1
    },
    yoga: {
      name: yogaName,
      number: yogaIndex + 1
    },
    karana: {
      name: karanaName,
      number: karanaIndex + 1
    },
    vara: {
      name: varaName,
      english: varaEnglish
    },
    sunrise: riseSet.sunrise,
    sunset: riseSet.sunset,
    rahuKala: { start: formatHourString(rahuStart), end: formatHourString(rahuEnd) },
    gulikaKala: { start: formatHourString(gulikaStart), end: formatHourString(gulikaEnd) },
    abhijitMuhurat: { start: formatHourString(abhijitStart), end: formatHourString(abhijitEnd) },
    choghadiya: {
      day: choghadiyaDay,
      night: choghadiyaNight
    },
    specialEvents: activeFestivals
  };
}

// -------------------------------------------------------------------------
// REST ROUTINGS
// -------------------------------------------------------------------------

/**
 * GET /api/panchang
 */
app.get('/api/panchang', (req: Request, res: Response) => {
  const { date, lat, lon, tz } = req.query;

  if (!date || !lat || !lon) {
     res.status(400).json({ error: 'Missing parameters. Required: date (YYYY-MM-DD), lat, lon' });
     return;
  }

  try {
    const [y, m, d] = String(date).split('-').map(Number);
    const result = calculatePanchangData({
      year: y,
      month: m,
      day: d,
      lat: Number(lat),
      lon: Number(lon),
      tz: tz ? Number(tz) : 5.5
    });
     res.json(result);
  } catch (err: any) {
     res.status(500).json({ error: 'Panchang calculation failed.', detail: err.message });
  }
});

/**
 * GET /api/panchang/month
 */
app.get('/api/panchang/month', (req: Request, res: Response) => {
  const { year, month, lat, lon, tz } = req.query;

  if (!year || !month || !lat || !lon) {
     res.status(400).json({ error: 'Missing parameters. Required: year, month, lat, lon' });
     return;
  }

  try {
    const y = Number(year);
    const m = Number(month); // 1-indexed (1=Jan, 12=Dec)
    const latitude = Number(lat);
    const longitude = Number(lon);
    const timezone = tz ? Number(tz) : 5.5;

    const daysInMonth = new Date(y, m, 0).getDate();
    const results = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const data = calculatePanchangData({
        year: y,
        month: m,
        day,
        lat: latitude,
        lon: longitude,
        tz: timezone
      });
      results.push(data);
    }
     res.json(results);
  } catch (err: any) {
     res.status(500).json({ error: 'Monthly panchang generation failed.', detail: err.message });
  }
});

/**
 * GET /api/festivals
 */
app.get('/api/festivals', (req: Request, res: Response) => {
  const { year, month } = req.query;
  if (!year || !month) {
     res.status(400).json({ error: 'Required: year, month' });
     return;
  }

  try {
    const y = Number(year);
    const m = Number(month);
    const daysInMonth = new Date(y, m, 0).getDate();
    const results = [];

    for (let d = 1; d <= daysInMonth; d++) {
      // Temporary basic solver to match festival names
      const mockPanchang = calculatePanchangData({
        year: y,
        month: m,
        day: d,
        lat: 28.6139,
        lon: 77.2090,
        tz: 5.5
      });

      if (mockPanchang.specialEvents && mockPanchang.specialEvents.length > 0) {
        mockPanchang.specialEvents.forEach(evt => {
          results.push({
            name: evt,
            date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
            tithi: mockPanchang.tithi.name,
            month: mockPanchang.hinduMonth
          });
        });
      }
    }
     res.json(results);
  } catch (err: any) {
     res.status(500).json({ error: 'Festival extraction failed.', detail: err.message });
  }
});

// Start Express listening
app.listen(PORT, () => {
  console.log(`Vedic Ephemeris calculation server active on port ${PORT}`);
});