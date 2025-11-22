/**
 * Configuration globale de l'application
 */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CONFIG = {
  // Dossiers
  REPORTS_DIR: path.join(__dirname, '..', '..', 'AUDIT_RESULTAT', 'rapports'),
  RAPPORTS_DIR: path.join(__dirname, '..', '..', 'AUDIT_RESULTAT', 'rapports'),
  TEMP_DIR: path.join(__dirname, '..', '..', 'AUDIT_RESULTAT', 'temp'),
  SCREENSHOTS_DIR: path.join(__dirname, '..', '..', 'AUDIT_RESULTAT', 'screenshots'),
  
  // Seuils d'analyse
  THRESHOLDS: {
    HEAVY_IMAGE_SIZE: 300000,      // 300 KB
    HEAVY_SCRIPT_SIZE: 200000,     // 200 KB
    SLOW_REQUEST_DURATION: 300,    // 300 ms
    LCP_THRESHOLD: 2500,           // 2.5 s
    CLS_THRESHOLD: 0.1,            // 0.1
    TBT_THRESHOLD: 300,            // 300 ms
  },
  
  // Options navigateur
  BROWSER_ARGS: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-cache',
    '--disable-application-cache'
  ],
  
  BROWSER_ARGS_LIGHTHOUSE: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-cache',
    '--disable-application-cache',
    '--disable-storage-reset=false',
    '--incognito'
  ],
  
  // Timeouts
  NAVIGATION_TIMEOUT: 60000,      // 60 s
  STABILIZATION_DELAY: 2000,      // 2 s
  METRICS_COLLECTION_DELAY: 1000, // 1 s
  
  // Lighthouse
  LIGHTHOUSE_CATEGORIES: ['performance', 'accessibility', 'best-practices', 'seo']
};
