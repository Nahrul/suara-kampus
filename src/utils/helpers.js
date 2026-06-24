/**
 * Helper Utilities untuk Suara Kampus
 */

/**
 * Generate tiket ID dengan format TRK-YYYY-XXX (contoh: TRK-2026-472)
 */
export const generateTicketId = () => {
  const year = new Date().getFullYear();
  // Generate random 3 digit number (100 - 999)
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `TRK-${year}-${randomNum}`;
};

/**
 * Format Firestore Timestamp atau Date menjadi string Bahasa Indonesia
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return '-';
  
  // Deteksi jika berupa Firestore Timestamp
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  
  if (isNaN(date.getTime())) return '-';
  
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
