const PURNIMA_FESTIVALS = {
  'Chaitra': 'Hanuman Jayanti',
  'Ashadha': 'Guru Purnima',
  'Phalguna': 'Holi / Holika Dahan',
  'Shravana': 'Raksha Bandhan',
  'Bhadrapada': 'Bhrapada Purnima',
  'Ashwin': 'Sharad Purnima',
  'Kartika': 'Kartik Purnima / Dev Deepawali'
};

const AMAVASYA_FESTIVALS = {
  'Kartika': 'Diwali / Lakshmi Puja',
  'Bhadrapada': 'Bhadrapada Amavasya',
  'Ashwayuja': 'Mahalaya Amavasya'
};

/**
 * Returns a list of festivals active on a given Hindu calendar day.
 * 
 * @param {string} month - Sanskrit month (e.g. 'Chaitra', 'Kartika')
 * @param {string} tithi - Tithi name (e.g. 'Pratipada', 'Purnima', 'Amavasya')
 * @param {string} paksha - 'Shukla' or 'Krishna'
 * @returns {string[]} Array of festival names
 */
export function getFestivalsForDay(month, tithi, paksha) {
  const festivals = [];
  const normalizedMonth = month ? month.trim() : '';
  const normalizedTithi = tithi ? tithi.trim() : '';
  const normalizedPaksha = paksha ? paksha.trim() : '';

  // 1. Ekadashi (Shukla and Krishna, every month)
  if (normalizedTithi === 'Ekadashi') {
    festivals.push(`${normalizedMonth} ${normalizedPaksha} Ekadashi Vrat`);
  }

  // 2. Pradosh Vrat (Trayodashi, every month in both Pakshas)
  if (normalizedTithi === 'Trayodashi') {
    festivals.push(`${normalizedPaksha} Pradosh Vrat`);
  }

  // 3. Chaturthi Vrats
  if (normalizedTithi === 'Chaturthi') {
    if (normalizedPaksha === 'Shukla') {
      if (normalizedMonth === 'Bhadrapada') {
        festivals.push('Ganesh Chaturthi / Ganeshotsav');
      } else {
        festivals.push('Vinayaka Chaturthi');
      }
    } else if (normalizedPaksha === 'Krishna') {
      if (normalizedMonth === 'Kartika') {
        festivals.push('Karwa Chauth / Karak Chaturthi');
      } else {
        festivals.push('Sankashti Chaturthi');
      }
    }
  }

  // 4. Purnima (Full moon, every month)
  if (normalizedTithi === 'Purnima') {
    const specialPurnima = PURNIMA_FESTIVALS[normalizedMonth];
    if (specialPurnima) {
      festivals.push(specialPurnima);
    } else {
      festivals.push(`${normalizedMonth} Purnima`);
    }
  }

  // 5. Amavasya (New moon, every month)
  if (normalizedTithi === 'Amavasya') {
    const specialAmavasya = AMAVASYA_FESTIVALS[normalizedMonth];
    if (specialAmavasya) {
      festivals.push(specialAmavasya);
    } else {
      festivals.push(`${normalizedMonth} Amavasya`);
    }
  }

  // 6. Annual Fixed-Tithi Festivals
  // Ram Navami: Chaitra Shukla Navami
  if (normalizedMonth === 'Chaitra' && normalizedPaksha === 'Shukla' && normalizedTithi === 'Navami') {
    festivals.push('Rama Navami');
  }

  // Janmashtami: Bhadrapada Krishna Ashtami
  if (normalizedMonth === 'Bhadrapada' && normalizedPaksha === 'Krishna' && normalizedTithi === 'Ashtami') {
    festivals.push('Krishna Janmashtami');
  }

  // Chhath Puja: Kartika Shukla Shashthi
  if (normalizedMonth === 'Kartika' && normalizedPaksha === 'Shukla' && normalizedTithi === 'Shashthi') {
    festivals.push('Chhath Puja');
  }

  // Maha Shivaratri: Phalguna Krishna Chaturdashi
  if (normalizedMonth === 'Phalguna' && normalizedPaksha === 'Krishna' && normalizedTithi === 'Chaturdashi') {
    festivals.push('Maha Shivaratri');
  }

  // Dussehra: Ashwin Shukla Dashami
  if (normalizedMonth === 'Ashwin' && normalizedPaksha === 'Shukla' && normalizedTithi === 'Dashami') {
    festivals.push('Dussehra / Vijayadashami');
  }

  // Navratri: Ashwin Shukla Pratipada through Ashwin Shukla Navami
  if (normalizedMonth === 'Ashwin' && normalizedPaksha === 'Shukla') {
    const navratriDays = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami'];
    const idx = navratriDays.indexOf(normalizedTithi);
    if (idx !== -1) {
      festivals.push(`Navratri - Day ${idx + 1} (Sharad Navratri)`);
    }
  }

  // Vasant Panchami: Magha Shukla Panchami
  if (normalizedMonth === 'Magha' && normalizedPaksha === 'Shukla' && normalizedTithi === 'Panchami') {
    festivals.push('Vasant Panchami / Saraswati Puja');
  }

  return festivals;
}

/**
 * Returns all prominent festivals/fasts for a given year & month.
 * Used for listing all month festivals in the header/bottom sheet.
 */
export function getMonthFestivalsList(hinduMonthName) {
  const monthFests = {
    'Chaitra': ['Chaitra Navratri', 'Rama Navami', 'Hanuman Jayanti Vrat'],
    'Vaishakha': ['Akshaya Tritiya', 'Narasimha Jayanti', 'Buddha Purnima'],
    'Jyeshtha': ['Ganga Dussehra', 'Nirjala Ekadashi', 'Vat Purnima Vrat'],
    'Ashadha': ['Jagannath Ratha Yatra', 'Devshayani Ekadashi', 'Guru Purnima'],
    'Shravana': ['Hariyali Teej', 'Nag Panchami', 'Raksha Bandhan / Shravani Purnima'],
    'Bhadrapada': ['Kajal Teej', 'Krishna Janmashtami', 'Ganesh Chaturthi', 'Anant Chaturdashi'],
    'Ashwin': ['Sharad Navratri', 'Durga Puja', 'Dussehra / Vijayadashami', 'Sharad Purnima'],
    'Kartika': ['Karwa Chauth', 'Dhanteras', 'Narak Chaturdashi', 'Diwali / Lakshmi Puja', 'Govardhan Puja', 'Bhai Dooj', 'Chhath Puja', 'Dev Deepawali'],
    'Margashirsha': ['Gita Jayanti', 'Dattatreya Jayanti', 'Margashirsha Purnima'],
    'Pausha': ['Saphala Ekadashi', 'Pausha Putrada Ekadashi', 'Paush Purnima'],
    'Magha': ['Mauni Amavasya', 'Vasant Panchami', 'Magha Purnima'],
    'Phalguna': ['Maha Shivaratri', 'Holika Dahan', 'Holi / Phalguna Purnima']
  };
  return monthFests[hinduMonthName] || [];
}
