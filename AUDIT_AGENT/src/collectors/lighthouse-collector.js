/**
 * Collecteur Lighthouse
 */
import puppeteer from 'puppeteer';
import lighthouse from 'lighthouse';
import fs from 'fs-extra';
import path from 'path';
import { CONFIG } from '../config.js';

export class LighthouseCollector {
  constructor(auditData) {
    this.auditData = auditData;
    this.browser = null;
  }

  /**
   * Initialiser le navigateur pour Lighthouse
   */
  async initBrowser() {
    console.log('🔦 Lancement de l\'audit Lighthouse avec profil isolé...\n');
    
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: CONFIG.BROWSER_ARGS_LIGHTHOUSE
    });
  }

  /**
   * Exécuter l'audit Lighthouse
   */
  async runAudit(url) {
    const { lhr } = await lighthouse(url, {
      port: new URL(this.browser.wsEndpoint()).port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: CONFIG.LIGHTHOUSE_CATEGORIES
    });

    return lhr;
  }

  /**
   * Sauvegarder le rapport Lighthouse
   */
  async saveReport(lhr) {
    const lighthousePath = path.join(CONFIG.TEMP_DIR, 'lighthouse.json');
    await fs.writeJson(lighthousePath, lhr, { spaces: 2 });
  }

  /**
   * Extraire les métriques du rapport Lighthouse
   */
  extractMetrics(lhr) {
    if (lhr.audits.metrics?.details?.items?.[0]) {
      const item = lhr.audits.metrics.details.items[0];
      
      this.auditData.metrics.speedIndex = item.speedIndex;
      this.auditData.metrics.tti = item.interactive;
      this.auditData.metrics.tbt = item.totalBlockingTime;
      
      if (!this.auditData.metrics.fcp) {
        this.auditData.metrics.fcp = item.firstContentfulPaint;
      }
      if (!this.auditData.metrics.lcp) {
        this.auditData.metrics.lcp = item.largestContentfulPaint;
      }
      if (!this.auditData.metrics.cls) {
        this.auditData.metrics.cls = item.cumulativeLayoutShift;
      }
    }
  }

  /**
   * Fermer le navigateur
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
    }
    console.log('✅ Audit Lighthouse terminé\n');
  }

  /**
   * Exécuter la collecte complète avec extraction exhaustive
   */
  async collect(url) {
    try {
      await this.initBrowser();
      const lhr = await this.runAudit(url);
      await this.saveReport(lhr);
      
      // Extraction exhaustive de TOUTES les données Lighthouse
      this.auditData.lighthouse = {
        // Données originales complètes
        rawReport: lhr,
        
        // Scores par catégorie
        scores: this.extractScores(lhr),
        
        // Métriques de performance
        metrics: this.extractDetailedMetrics(lhr),
        
        // Tous les audits (passed, failed, not-applicable, informative)
        allAudits: this.extractAllAudits(lhr),
        
        // Opportunités d'amélioration
        opportunities: this.extractOpportunities(lhr),
        
        // Diagnostics
        diagnostics: this.extractDiagnostics(lhr),
        
        // Informations sur l'environnement
        environment: {
          userAgent: lhr.userAgent,
          networkUserAgent: lhr.environment?.networkUserAgent,
          benchmarkIndex: lhr.environment?.benchmarkIndex,
          credits: lhr.environment?.credits
        },
        
        // Timing de l'audit
        timing: lhr.timing,
        
        // URLs
        urls: {
          requested: lhr.requestedUrl,
          final: lhr.finalUrl
        },
        
        // Avertissements
        runWarnings: lhr.runWarnings || [],
        
        // Informations stack
        stackPacks: lhr.stackPacks || []
      };
      
      // Extraction des métriques pour compatibilité
      this.extractMetrics(lhr);
      
    } finally {
      await this.close();
    }
  }

  /**
   * Extrait les scores de toutes les catégories
   */
  extractScores(lhr) {
    const scores = {};
    for (const [categoryId, category] of Object.entries(lhr.categories || {})) {
      scores[categoryId] = {
        score: category.score ? Math.round(category.score * 100) : 0,
        title: category.title,
        description: category.description,
        manualDescription: category.manualDescription
      };
    }
    return scores;
  }

  /**
   * Extrait toutes les métriques détaillées
   */
  extractDetailedMetrics(lhr) {
    const metricsAudit = lhr.audits?.metrics;
    if (!metricsAudit?.details?.items?.[0]) {
      return {};
    }

    const item = metricsAudit.details.items[0];
    return {
      // Core Web Vitals
      lcp: item.largestContentfulPaint,
      fid: item.maxPotentialFID,
      cls: item.cumulativeLayoutShift,
      
      // Autres métriques importantes
      fcp: item.firstContentfulPaint,
      si: item.speedIndex,
      tti: item.interactive,
      tbt: item.totalBlockingTime,
      
      // Métriques additionnelles
      observedLoad: metricsAudit.details.items[0].observedLoad,
      observedDomContentLoaded: metricsAudit.details.items[0].observedDomContentLoaded,
      observedFirstPaint: metricsAudit.details.items[0].observedFirstPaint,
      observedFirstContentfulPaint: metricsAudit.details.items[0].observedFirstContentfulPaint,
      observedLargestContentfulPaint: metricsAudit.details.items[0].observedLargestContentfulPaint,
      observedTimeOrigin: metricsAudit.details.items[0].observedTimeOrigin,
      observedTraceEnd: metricsAudit.details.items[0].observedTraceEnd
    };
  }

  /**
   * Extrait TOUS les audits (passés, échoués, non applicables, informatifs)
   */
  extractAllAudits(lhr) {
    const audits = {
      passed: [],
      failed: [],
      notApplicable: [],
      informative: [],
      manual: []
    };

    for (const [auditId, audit] of Object.entries(lhr.audits || {})) {
      const auditData = {
        id: auditId,
        title: audit.title,
        description: audit.description,
        score: audit.score,
        scoreDisplayMode: audit.scoreDisplayMode,
        displayValue: audit.displayValue,
        numericValue: audit.numericValue,
        numericUnit: audit.numericUnit
      };

      // Ajouter les détails si disponibles
      if (audit.details) {
        auditData.details = {
          type: audit.details.type,
          items: audit.details.items?.slice(0, 10), // Limiter à 10 items pour ne pas surcharger
          summary: audit.details.summary,
          headings: audit.details.headings
        };
      }

      // Ajouter les savings si disponibles
      if (audit.details?.overallSavingsMs !== undefined) {
        auditData.savings = {
          ms: audit.details.overallSavingsMs,
          bytes: audit.details.overallSavingsBytes
        };
      }

      // Classer selon le type
      if (audit.scoreDisplayMode === 'manual') {
        audits.manual.push(auditData);
      } else if (audit.scoreDisplayMode === 'notApplicable') {
        audits.notApplicable.push(auditData);
      } else if (audit.scoreDisplayMode === 'informative') {
        audits.informative.push(auditData);
      } else if (audit.score === null) {
        audits.informative.push(auditData);
      } else if (audit.score >= 0.9) {
        audits.passed.push(auditData);
      } else {
        audits.failed.push(auditData);
      }
    }

    return audits;
  }

  /**
   * Extrait les opportunités d'amélioration
   */
  extractOpportunities(lhr) {
    const opportunities = [];
    
    for (const [auditId, audit] of Object.entries(lhr.audits || {})) {
      if (audit.details?.overallSavingsMs && audit.details.overallSavingsMs > 0) {
        opportunities.push({
          id: auditId,
          title: audit.title,
          description: audit.description,
          savingsMs: Math.round(audit.details.overallSavingsMs),
          savingsBytes: audit.details.overallSavingsBytes,
          displayValue: audit.displayValue,
          score: audit.score,
          items: audit.details.items || []
        });
      }
    }

    // Trier par impact (temps gagné)
    return opportunities.sort((a, b) => b.savingsMs - a.savingsMs);
  }

  /**
   * Extrait les diagnostics
   */
  extractDiagnostics(lhr) {
    const diagnostics = [];
    
    const diagnosticAudits = [
      'mainthread-work-breakdown',
      'bootup-time',
      'uses-long-cache-ttl',
      'total-byte-weight',
      'dom-size',
      'critical-request-chains',
      'user-timings',
      'layout-shift-elements',
      'long-tasks',
      'non-composited-animations',
      'unsized-images',
      'third-party-summary'
    ];

    for (const auditId of diagnosticAudits) {
      const audit = lhr.audits?.[auditId];
      if (audit) {
        diagnostics.push({
          id: auditId,
          title: audit.title,
          description: audit.description,
          displayValue: audit.displayValue,
          score: audit.score,
          details: audit.details,
          numericValue: audit.numericValue
        });
      }
    }

    return diagnostics;
  }
}
