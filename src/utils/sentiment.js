/**
 * Analisis Sentimen Sederhana Bahasa Indonesia (Offline)
 */

const positiveKeywords = [
  'bagus', 'cepat', 'baik', 'puas', 'mantap', 'ramah', 'bersih', 
  'nyaman', 'membantu', 'keren', 'oke', 'indah', 'hebat', 
  'mudah', 'rapi', 'terbuka', 'adil', 'bagus', 'sopan'
];

const negativeKeywords = [
  'buruk', 'rusak', 'lambat', 'kecewa', 'marah', 'kotor', 
  'mahal', 'kasar', 'sulit', 'antre', 'lelet', 'jelek', 
  'rugi', 'lamban', 'macet', 'pungli', 'persulit', 'lambat'
];

export const analyzeSentiment = (text) => {
  if (!text) return 'Netral';
  
  const words = text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/);
  let score = 0;

  words.forEach(word => {
    if (positiveKeywords.includes(word)) {
      score += 1;
    } else if (negativeKeywords.includes(word)) {
      score -= 1;
    }
  });

  if (score > 0) return 'Positif';
  if (score < 0) return 'Negatif';
  return 'Netral';
};

export const getSentimentEmoji = (sentiment) => {
  switch (sentiment) {
    case 'Positif':
      return '😊';
    case 'Negatif':
      return '😡';
    default:
      return '😐';
  }
};
