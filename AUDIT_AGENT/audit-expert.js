#!/usr/bin/env node
/**
 * PUPPETEER AUDIT AGENT - VERSION EXPERT 2.0
 * Audit de performance web de niveau professionnel
 * 
 * Fonctionnalités complètes:
 * - Performance Timeline API complète
 * - Coverage CSS/JS détaillée
 * - Analyse structurelle DOM/CSS/JS
 * - Network Waterfall textuel
 * - Extraction Lighthouse exhaustive
 * - Rapport expert 16 sections
 */

import puppeteer from 'puppeteer';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { CONFIG } from './src/config.js';

// Collecteurs
import { PerformanceTimelineCollector } from './src/collectors/performance-timeline-collector.js';
import { CoverageCollector } from './src/collectors/coverage-collector.js';
import { DOMAnalyzer } from './src/collectors/dom-analyzer.js';
import { CSSAnalyzer } from './src/collectors/css-analyzer.js';
import { JSAnalyzer } from './src/collectors/js-analyzer.js';
import { LighthouseCollector } from './src/collectors/lighthouse-collector.js';

// Générateur
import { ExpertReportGenerator } from './src/generators/expert-report-generator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Données collectées globales - Version Expert
const auditData = {
  url: '',
  date: new Date(),
  consoleErrors: [],
  consoleWarnings: [],
  consoleLogs: [],
  networkIssues: {
    errors404: [],
    errors500: [],
    heavyImages: [],
    heavyScripts: [],
    slowRequests: [],
    corsErrors: []
  },
  metrics: {
    lcp: null,
    cls: null,
    fcp: null,
    tbt: null,
    tti: null,
    speedIndex: null
  },
  lighthouse: null,
  bundles: {
    totalJS: 0,
    totalCSS: 0,
    totalImages: 0,
    heavyAssets: []
  },
  // Nouvelles structures pour audit expert
  performanceTimeline: {
    resources: [],
    navigation: null,
    paints: [],
    longTasks: [],
    marks: [],
    measures: []
  },
  coverage: {
    css: [],
    js: []
  },
  dom: {
    totalNodes: 0,
    maxDepth: 0,
    interactiveElements: 0,
    scriptsCount: 0,
    stylesCount: 0,
    duplicateIds: [],
    imagesWithoutDimensions: 0,
    linksWithoutText: 0,
    inlineAssets: 0,
    suspiciousElements: []
  },
  cssStructure: {
    totalRules: 0,
    totalSelectors: 0,
    specificSelectors: [],
    unusedSelectors: [],
    heavyFiles: [],
    inlineStyles: 0
  },
  jsStructure: {
    files: [],
    totalEvaluationTime: 0,
    blockingScripts: [],
    inlineScripts: 0,
    unminifiedScripts: []
  },
  networkWaterfall: []
};

/**
 * Fonction principale
 */
async function main() {
  console.clear();
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║   🚀 PUPPETEER AUDIT AGENT v2.0 - MODE EXPERT                 ║');
  console.log('║   Audit de Performance Web Professionnel                      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  // Demander l'URL
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'url',
      message: '🌐 URL du site à auditer:',
      validate: (input) => {
        try {
          new URL(input);
          return true;
        } catch {
          return 'Veuillez entrer une URL valide (ex: https://example.com)';
        }
      }
    }
  ]);

  auditData.url = answers.url;
  auditData.date = new Date();

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log(`📊 Démarrage de l'audit expert sur: ${auditData.url}\n`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  let browser;

  try {
    // Étape 0: Nettoyage pré-audit COMPLET
    console.log('🧹 Phase 0: Nettoyage pré-audit complet...\n');
    await fs.emptyDir(CONFIG.TEMP_DIR);
    await fs.emptyDir(CONFIG.SCREENSHOTS_DIR);
    await fs.emptyDir(CONFIG.REPORTS_DIR);
    console.log('✅ Tous les dossiers nettoyés (temp, screenshots, rapports)\n');

    // Étape 1: Lancement du navigateur en mode incognito
    console.log('🌐 Phase 1: Lancement du navigateur (mode incognito)...\n');
    browser = await puppeteer.launch({
      headless: 'new',
      args: CONFIG.BROWSER_ARGS
    });

    const context = await browser.createIncognitoBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    console.log('✅ Navigateur prêt (contexte isolé)\n');

    // Étape 2: Configuration des écouteurs d'événements
    console.log('🎧 Phase 2: Configuration des écouteurs...\n');
    setupEventListeners(page);
    console.log('✅ Écouteurs configurés\n');

    // Étape 3: Démarrage de la collecte Coverage
    console.log('📊 Phase 3: Démarrage de la collecte Coverage CSS/JS...\n');
    const coverageCollector = new CoverageCollector(page);
    await coverageCollector.startCollection();
    console.log('✅ Coverage activée\n');

    // Étape 4: Configuration analyseurs JS
    console.log('⚙️ Phase 4: Configuration des analyseurs JavaScript...\n');
    const jsAnalyzer = new JSAnalyzer(page);
    await jsAnalyzer.setupListeners();
    console.log('✅ Analyseurs JS configurés\n');

    // Étape 5: Navigation
    console.log(`🌍 Phase 5: Navigation vers ${auditData.url}...\n`);
    const startTime = Date.now();
    await page.goto(auditData.url, {
      waitUntil: 'networkidle0',
      timeout: 60000
    });
    const loadTime = Date.now() - startTime;
    console.log(`✅ Page chargée en ${loadTime}ms\n`);

    // Étape 6: Collecte Web Vitals via PerformanceObserver
    console.log('💓 Phase 6: Collecte des Core Web Vitals...\n');
    await collectWebVitals(page);
    console.log('✅ Web Vitals collectées\n');

    // Étape 7: Performance Timeline
    console.log('⏱️ Phase 7: Collecte Performance Timeline...\n');
    const perfTimelineCollector = new PerformanceTimelineCollector(page);
    auditData.performanceTimeline = await perfTimelineCollector.collect();
    console.log(`✅ Timeline collectée (${auditData.performanceTimeline.resources.length} ressources)\n`);

    // Étape 8: Analyse DOM
    console.log('🏗️ Phase 8: Analyse de la structure DOM...\n');
    const domAnalyzer = new DOMAnalyzer(page);
    auditData.dom = await domAnalyzer.analyze();
    const domScore = domAnalyzer.calculateDOMScore(auditData.dom);
    console.log(`✅ DOM analysé (${auditData.dom.totalNodes} nœuds, score: ${domScore}/100)\n`);

    // Étape 9: Analyse CSS
    console.log('🎨 Phase 9: Analyse de la structure CSS...\n');
    const cssAnalyzer = new CSSAnalyzer(page);
    auditData.cssStructure = await cssAnalyzer.analyze();
    const cssScore = cssAnalyzer.calculateCSSScore(auditData.cssStructure);
    console.log(`✅ CSS analysé (${auditData.cssStructure.totalRules} règles, score: ${cssScore}/100)\n`);

    // Étape 10: Analyse JS
    console.log('⚙️ Phase 10: Analyse de la structure JavaScript...\n');
    auditData.jsStructure = await jsAnalyzer.analyze();
    const jsScore = jsAnalyzer.calculateJSScore(auditData.jsStructure);
    console.log(`✅ JS analysé (${auditData.jsStructure.files.length} scripts, score: ${jsScore}/100)\n`);

    // Étape 11: Screenshot
    console.log('📸 Phase 11: Capture d\'écran...\n');
    const screenshotPath = path.join(CONFIG.SCREENSHOTS_DIR, `screenshot-${Date.now()}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`✅ Screenshot sauvegardé: ${screenshotPath}\n`);

    // Étape 12: Arrêt Coverage et analyse
    console.log('📊 Phase 12: Arrêt et analyse Coverage...\n');
    const coverageData = await coverageCollector.stopCollection();
    auditData.coverage = coverageData;
    const coverageSummary = coverageCollector.getSummary(coverageData);
    console.log(`✅ Coverage analysée (CSS: ${coverageSummary.css.averageUsage}%, JS: ${coverageSummary.js.averageUsage}%)\n`);

    // Étape 13: Fermeture navigateur Puppeteer
    console.log('🚪 Phase 13: Fermeture du navigateur Puppeteer...\n');
    await browser.close();
    browser = null;
    console.log('✅ Navigateur fermé\n');

    // Étape 14: Audit Lighthouse (instance séparée)
    console.log('🔦 Phase 14: Audit Lighthouse (instance isolée)...\n');
    const lighthouseCollector = new LighthouseCollector(auditData);
    await lighthouseCollector.collect(auditData.url);
    console.log('✅ Lighthouse terminé\n');

    // Étape 15: Génération du rapport expert
    console.log('📝 Phase 15: Génération du rapport expert (16 sections)...\n');
    const reportGenerator = new ExpertReportGenerator(auditData);
    const markdownContent = await reportGenerator.generate();

    // Sauvegarder le rapport
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const reportFilename = `audit-expert-${timestamp}.md`;
    const reportPath = path.join(CONFIG.REPORTS_DIR, reportFilename);
    
    await fs.ensureDir(CONFIG.REPORTS_DIR);
    await fs.writeFile(reportPath, markdownContent, 'utf-8');
    
    console.log(`✅ Rapport généré: ${reportPath}\n`);

    // Résumé final
    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ✅ AUDIT TERMINÉ                           ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    console.log(`📊 Rapport: ${reportFilename}`);
    console.log(`📸 Screenshot: ${path.basename(screenshotPath)}`);
    console.log(`\n🎯 Statistiques clés:`);
    console.log(`   - Erreurs console: ${auditData.consoleErrors.length}`);
    console.log(`   - Erreurs 404: ${auditData.networkIssues.errors404.length}`);
    console.log(`   - Nœuds DOM: ${auditData.dom.totalNodes}`);
    console.log(`   - Long Tasks: ${auditData.performanceTimeline.longTasks?.length || 0}`);
    console.log(`   - Coverage CSS: ${coverageSummary.css.averageUsage}%`);
    console.log(`   - Coverage JS: ${coverageSummary.js.averageUsage}%`);
    
    if (auditData.lighthouse?.scores) {
      console.log(`\n📈 Scores Lighthouse:`);
      for (const [key, data] of Object.entries(auditData.lighthouse.scores)) {
        console.log(`   - ${data.title}: ${data.score}/100`);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('\n❌ Erreur lors de l\'audit:\n', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Configure les écouteurs d'événements sur la page
 */
function setupEventListeners(page) {
  // Console logs
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    
    if (type === 'error') {
      auditData.consoleErrors.push(text);
    } else if (type === 'warning') {
      auditData.consoleWarnings.push(text);
    } else {
      auditData.consoleLogs.push(text);
    }
  });

  // Erreurs de page
  page.on('pageerror', error => {
    auditData.consoleErrors.push(`Page Error: ${error.message}`);
  });

  // Réponses réseau
  page.on('response', async response => {
    const url = response.url();
    const status = response.status();
    const request = response.request();
    const resourceType = request.resourceType();

    try {
      // Erreurs 404
      if (status === 404) {
        auditData.networkIssues.errors404.push({ url, status });
      }

      // Erreurs 500+
      if (status >= 500) {
        auditData.networkIssues.errors500.push({ url, status });
      }

      // Analyser les ressources
      const headers = response.headers();
      const contentLength = parseInt(headers['content-length'] || '0');

      // Images lourdes
      if (resourceType === 'image' && contentLength > CONFIG.THRESHOLDS.HEAVY_IMAGE_SIZE) {
        auditData.networkIssues.heavyImages.push({ url, size: contentLength });
        auditData.bundles.totalImages += contentLength;
      }

      // Scripts lourds
      if (resourceType === 'script' && contentLength > 100000) {
        auditData.networkIssues.heavyScripts.push({ url, size: contentLength });
        auditData.bundles.totalJS += contentLength;
      }

      // CSS
      if (resourceType === 'stylesheet') {
        auditData.bundles.totalCSS += contentLength;
      }

    } catch (e) {
      // Ignorer les erreurs de parsing
    }
  });

  // Échecs de requêtes
  page.on('requestfailed', request => {
    const url = request.url();
    const failure = request.failure();
    
    if (failure && failure.errorText.includes('net::ERR_FAILED')) {
      auditData.networkIssues.corsErrors.push({ url, error: failure.errorText });
    }
  });
}

/**
 * Collecte les Web Vitals via PerformanceObserver
 */
async function collectWebVitals(page) {
  await page.evaluate(() => {
    return new Promise((resolve) => {
      const vitals = {};
      let observersCompleted = 0;
      const totalObservers = 2;

      function checkComplete() {
        observersCompleted++;
        if (observersCompleted >= totalObservers) {
          resolve(vitals);
        }
      }

      // LCP
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.lcp = lastEntry.renderTime || lastEntry.loadTime;
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => {
          lcpObserver.disconnect();
          checkComplete();
        }, 1000);
      } catch (e) {
        checkComplete();
      }

      // CLS
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
          vitals.cls = clsValue;
        });
        clsObserver.observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => {
          clsObserver.disconnect();
          vitals.cls = clsValue;
          checkComplete();
        }, 1000);
      } catch (e) {
        checkComplete();
      }
    });
  }).then(vitals => {
    if (vitals.lcp) auditData.metrics.lcp = vitals.lcp;
    if (vitals.cls !== undefined) auditData.metrics.cls = vitals.cls;
  });
}

// Lancer l'audit
main().catch(error => {
  console.error('Erreur fatale:', error);
  process.exit(1);
});
