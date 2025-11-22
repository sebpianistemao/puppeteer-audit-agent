/**
 * Coverage Collector
 * Analyse la couverture CSS/JS pour identifier le code inutilisé
 */

export class CoverageCollector {
  constructor(page) {
    this.page = page;
  }

  /**
   * Démarre la collecte de couverture CSS et JS
   */
  async startCollection() {
    await Promise.all([
      this.page.coverage.startCSSCoverage({ resetOnNavigation: false }),
      this.page.coverage.startJSCoverage({ resetOnNavigation: false, includeRawScriptCoverage: true })
    ]);
  }

  /**
   * Arrête la collecte et analyse les résultats
   */
  async stopCollection() {
    const [cssCoverage, jsCoverage] = await Promise.all([
      this.page.coverage.stopCSSCoverage(),
      this.page.coverage.stopJSCoverage()
    ]);

    return {
      css: this.analyzeCSSCoverage(cssCoverage),
      js: this.analyzeJSCoverage(jsCoverage)
    };
  }

  /**
   * Analyse détaillée de la couverture CSS
   */
  analyzeCSSCoverage(cssCoverage) {
    const analysis = [];

    for (const entry of cssCoverage) {
      const url = entry.url;
      const totalBytes = entry.text.length;
      let usedBytes = 0;

      // Calculer les octets utilisés
      for (const range of entry.ranges) {
        usedBytes += range.end - range.start - 1;
      }

      const unusedBytes = totalBytes - usedBytes;
      const percentageUsed = totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0;

      // Identifier les zones non utilisées
      const unusedRanges = [];
      let lastEnd = 0;
      
      for (const range of entry.ranges.sort((a, b) => a.start - b.start)) {
        if (range.start > lastEnd) {
          const unusedText = entry.text.substring(lastEnd, range.start);
          // Extraire les sélecteurs non utilisés
          const selectors = this.extractCSSSelectors(unusedText);
          if (selectors.length > 0) {
            unusedRanges.push({
              start: lastEnd,
              end: range.start,
              size: range.start - lastEnd,
              sampleSelectors: selectors.slice(0, 5) // Premiers 5 sélecteurs
            });
          }
        }
        lastEnd = range.end;
      }

      // Vérifier la fin du fichier
      if (lastEnd < totalBytes) {
        const unusedText = entry.text.substring(lastEnd);
        const selectors = this.extractCSSSelectors(unusedText);
        if (selectors.length > 0) {
          unusedRanges.push({
            start: lastEnd,
            end: totalBytes,
            size: totalBytes - lastEnd,
            sampleSelectors: selectors.slice(0, 5)
          });
        }
      }

      analysis.push({
        url,
        totalBytes,
        usedBytes,
        unusedBytes,
        percentageUsed: Math.round(percentageUsed * 100) / 100,
        percentageUnused: Math.round((100 - percentageUsed) * 100) / 100,
        unusedRangesCount: unusedRanges.length,
        unusedRanges: unusedRanges.slice(0, 3), // Top 3 zones non utilisées
        isInline: url.startsWith('data:') || url.includes('inline'),
        recommendation: this.getCSSRecommendation(percentageUsed, totalBytes, unusedBytes)
      });
    }

    return analysis;
  }

  /**
   * Analyse détaillée de la couverture JS
   */
  analyzeJSCoverage(jsCoverage) {
    const analysis = [];

    for (const entry of jsCoverage) {
      const url = entry.url;
      const totalBytes = entry.text.length;
      let usedBytes = 0;

      // Calculer les octets utilisés
      for (const range of entry.ranges) {
        usedBytes += range.end - range.start - 1;
      }

      const unusedBytes = totalBytes - usedBytes;
      const percentageUsed = totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0;

      // Identifier les fonctions non utilisées
      const unusedFunctions = this.extractUnusedJSFunctions(entry);

      analysis.push({
        url,
        totalBytes,
        usedBytes,
        unusedBytes,
        percentageUsed: Math.round(percentageUsed * 100) / 100,
        percentageUnused: Math.round((100 - percentageUsed) * 100) / 100,
        unusedFunctionsCount: unusedFunctions.length,
        unusedFunctions: unusedFunctions.slice(0, 5), // Top 5 fonctions
        isInline: url.startsWith('data:') || url === '__puppeteer_evaluation_script__',
        isThirdParty: this.isThirdPartyScript(url),
        recommendation: this.getJSRecommendation(percentageUsed, totalBytes, unusedBytes, url)
      });
    }

    return analysis;
  }

  /**
   * Extrait les sélecteurs CSS d'un bloc de texte
   */
  extractCSSSelectors(text) {
    const selectors = [];
    // Regex simple pour extraire les sélecteurs CSS
    const selectorRegex = /([.#]?[\w-]+(?:\s*[>+~]\s*)?[\w-]*)\s*\{/g;
    let match;
    
    while ((match = selectorRegex.exec(text)) !== null && selectors.length < 10) {
      const selector = match[1].trim();
      if (selector && selector.length > 1) {
        selectors.push(selector);
      }
    }
    
    return selectors;
  }

  /**
   * Extrait les fonctions non utilisées du code JS
   */
  extractUnusedJSFunctions(entry) {
    const functions = [];
    const text = entry.text;

    // Regex pour détecter les déclarations de fonctions
    const functionRegex = /function\s+(\w+)\s*\(|const\s+(\w+)\s*=\s*(?:async\s*)?\(|(\w+)\s*:\s*(?:async\s*)?function\s*\(/g;
    let match;

    while ((match = functionRegex.exec(text)) !== null && functions.length < 10) {
      const functionName = match[1] || match[2] || match[3];
      const position = match.index;

      // Vérifier si cette position est dans une zone non utilisée
      const isUnused = !entry.ranges.some(range => 
        position >= range.start && position < range.end
      );

      if (isUnused && functionName) {
        functions.push({
          name: functionName,
          position
        });
      }
    }

    return functions;
  }

  /**
   * Détermine si un script est tiers
   */
  isThirdPartyScript(url) {
    const thirdPartyDomains = [
      'google-analytics.com',
      'googletagmanager.com',
      'facebook.net',
      'doubleclick.net',
      'cdn.jsdelivr.net',
      'unpkg.com',
      'cdnjs.cloudflare.com'
    ];

    return thirdPartyDomains.some(domain => url.includes(domain));
  }

  /**
   * Génère une recommandation pour le CSS
   */
  getCSSRecommendation(percentageUsed, totalBytes, unusedBytes) {
    if (percentageUsed > 80) {
      return 'Excellent: le fichier CSS est bien optimisé';
    } else if (percentageUsed > 50) {
      return `Modéré: ${Math.round((unusedBytes / 1024) * 10) / 10} KB de CSS inutilisé pourraient être supprimés`;
    } else if (percentageUsed > 20) {
      return `Problématique: ${Math.round((unusedBytes / 1024) * 10) / 10} KB de CSS inutilisé - envisager le code splitting`;
    } else {
      return `Critique: ${Math.round((unusedBytes / 1024) * 10) / 10} KB de CSS inutilisé - restructuration nécessaire`;
    }
  }

  /**
   * Génère une recommandation pour le JS
   */
  getJSRecommendation(percentageUsed, totalBytes, unusedBytes, url) {
    const kbUnused = Math.round((unusedBytes / 1024) * 10) / 10;
    
    if (percentageUsed > 80) {
      return 'Excellent: le code JavaScript est bien optimisé';
    } else if (percentageUsed > 50) {
      return `Modéré: ${kbUnused} KB de JS inutilisé - envisager le lazy loading`;
    } else if (percentageUsed > 20) {
      if (this.isThirdPartyScript(url)) {
        return `Problématique: script tiers avec ${kbUnused} KB inutilisé - charger à la demande`;
      }
      return `Problématique: ${kbUnused} KB de JS inutilisé - code splitting recommandé`;
    } else {
      return `Critique: ${kbUnused} KB de JS inutilisé - refactorisation nécessaire`;
    }
  }

  /**
   * Résumé global de la couverture
   */
  getSummary(coverage) {
    const cssSummary = {
      totalFiles: coverage.css.length,
      totalBytes: coverage.css.reduce((sum, f) => sum + f.totalBytes, 0),
      usedBytes: coverage.css.reduce((sum, f) => sum + f.usedBytes, 0),
      unusedBytes: coverage.css.reduce((sum, f) => sum + f.unusedBytes, 0),
      averageUsage: 0
    };
    cssSummary.averageUsage = cssSummary.totalBytes > 0 
      ? Math.round((cssSummary.usedBytes / cssSummary.totalBytes) * 100 * 100) / 100
      : 0;

    const jsSummary = {
      totalFiles: coverage.js.length,
      totalBytes: coverage.js.reduce((sum, f) => sum + f.totalBytes, 0),
      usedBytes: coverage.js.reduce((sum, f) => sum + f.usedBytes, 0),
      unusedBytes: coverage.js.reduce((sum, f) => sum + f.unusedBytes, 0),
      averageUsage: 0,
      thirdPartyFiles: coverage.js.filter(f => f.isThirdParty).length
    };
    jsSummary.averageUsage = jsSummary.totalBytes > 0 
      ? Math.round((jsSummary.usedBytes / jsSummary.totalBytes) * 100 * 100) / 100
      : 0;

    return {
      css: cssSummary,
      js: jsSummary,
      totalWastedBytes: cssSummary.unusedBytes + jsSummary.unusedBytes,
      totalWastedKB: Math.round((cssSummary.unusedBytes + jsSummary.unusedBytes) / 1024 * 10) / 10
    };
  }
}
