const CLIENT_ID = process.env.EXPO_PUBLIC_PROKERALA_CLIENT_ID?.trim();
const CLIENT_SECRET = process.env.EXPO_PUBLIC_PROKERALA_CLIENT_SECRET?.trim();

let cachedToken = null;
let tokenExpiry = 0;

/**
 * Fetches or returns cached OAuth2 access token for Prokerala API.
 */
export async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('Prokerala API credentials missing in environment.');
    throw new Error('Prokerala credentials missing.');
  }

  try {
    const response = await fetch('https://api.prokerala.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=client_credentials&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}`,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch Prokerala token: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    cachedToken = data.access_token;
    // Set expiry 60 seconds early as buffer
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000;
    return cachedToken;
  } catch (error) {
    console.error('Prokerala token generation failed:', error);
    throw error;
  }
}

/**
 * Robustly formats a Date object as ISO8601 with India Standard Time (+05:30) offset.
 * e.g., 2026-06-01T06:00:00+05:30
 */
export function formatISODatetime(date) {
  const pad = (n) => (n < 10 ? '0' + n : n);
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  // Standard daily panchang is calculated at morning 06:00:00 local time
  return `${year}-${month}-${day}T06:00:00+05:30`;
}

/**
 * Fetches Panchang data for a specific date and coordinates.
 */
export async function getPanchang(dateObj, latitude, longitude) {
  try {
    const token = await getAccessToken();
    const datetimeStr = formatISODatetime(dateObj);
    const coordinatesStr = `${latitude},${longitude}`;

    const url = `https://api.prokerala.com/v2/astrology/panchang?ayanamsa=1&coordinates=${coordinatesStr}&datetime=${encodeURIComponent(datetimeStr)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API error: ${response.status} - ${errText}`);
    }

    const resJson = await response.json();
    const rawData = resJson?.data || {};

    // Defensively parse values supporting both array and single object shapes
    const tithiArr = rawData.panchang?.tithi;
    const tithiObj = Array.isArray(tithiArr) ? tithiArr[0] : (tithiArr || {});
    const tithiName = tithiObj?.name || 'Amavasya'; // Default fallback
    const pakshaName = tithiObj?.paksha?.name || 'Shukla Paksha';

    const nakshatraArr = rawData.panchang?.nakshatra;
    const nakshatraObj = Array.isArray(nakshatraArr) ? nakshatraArr[0] : (nakshatraArr || {});
    const nakshatraName = nakshatraObj?.name || 'Unknown';

    const yogaArr = rawData.panchang?.yoga;
    const yogaObj = Array.isArray(yogaArr) ? yogaArr[0] : (yogaArr || {});
    const yogaName = yogaObj?.name || 'Unknown';

    const karanaArr = rawData.panchang?.karana;
    const karanaObj = Array.isArray(karanaArr) ? karanaArr[0] : (karanaArr || {});
    const karanaName = karanaObj?.name || 'Unknown';

    // Parse Sunrise/Sunset (extract HH:MM)
    const rawSunrise = rawData.sunrise || rawData.panchang?.sunrise || '';
    const rawSunset = rawData.sunset || rawData.panchang?.sunset || '';

    const formatTime = (isoStr) => {
      if (!isoStr) return '--:--';
      try {
        const matches = isoStr.match(/T(\d{2}):(\d{2})/);
        return matches ? `${matches[1]}:${matches[2]}` : '--:--';
      } catch {
        return '--:--';
      }
    };

    // Extract Hindu month if provided directly
    const lunarMonthName = rawData.panchang?.lunar_month?.name || tithiObj?.lunar_month?.name || '';

    // Extract festivals if any
    const festivals = rawData.panchang?.festivals || rawData.festivals || [];
    const eventNames = Array.isArray(festivals) ? festivals.map(f => f.name || f) : [];

    return {
      tithi: tithiName,
      paksha: pakshaName, // e.g. "Shukla Paksha" or "Krishna Paksha"
      nakshatra: nakshatraName,
      yoga: yogaName,
      karana: karanaName,
      sunrise: formatTime(rawSunrise),
      sunset: formatTime(rawSunset),
      lunarMonth: lunarMonthName,
      events: eventNames,
      rawDate: dateObj,
    };
  } catch (error) {
    console.error('getPanchang call failed:', error);
    throw error;
  }
}
