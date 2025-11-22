/**
 * Utilitaires de formatage
 */

/**
 * Formater les octets en taille lisible
 */
export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Formater le temps en ms ou secondes
 */
export function formatTime(ms) {
  if (ms === null || ms === undefined) return 'N/A';
  if (ms < 1000) return Math.round(ms) + ' ms';
  return (ms / 1000).toFixed(2) + ' s';
}

/**
 * Obtenir l'emoji de score basé sur la valeur
 */
export function getScoreEmoji(score) {
  if (score === null || score === undefined) return '⚪';
  if (score >= 0.9) return '🟢';
  if (score >= 0.5) return '🟡';
  return '🔴';
}

/**
 * Générer un nom de fichier avec timestamp
 */
export function generateTimestampedFilename(prefix = 'audit', extension = 'md') {
  const date = new Date();
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}-${String(date.getHours()).padStart(2, '0')}h${String(date.getMinutes()).padStart(2, '0')}`;
  return `${prefix}-${dateStr}.${extension}`;
}

/**
 * Valider une URL
 */
export function isValidURL(urlString) {
  try {
    new URL(urlString);
    return true;
  } catch {
    return false;
  }
}
