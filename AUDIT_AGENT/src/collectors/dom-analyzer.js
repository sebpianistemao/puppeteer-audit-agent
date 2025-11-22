/**
 * DOM Analyzer
 * Analyse la structure DOM pour identifier les problèmes de performance et d'accessibilité
 */

export class DOMAnalyzer {
  constructor(page) {
    this.page = page;
  }

  /**
   * Analyse complète de la structure DOM
   */
  async analyze() {
    const analysis = await this.page.evaluate(() => {
      const data = {
        totalNodes: 0,
        maxDepth: 0,
        interactiveElements: 0,
        scriptsCount: 0,
        stylesCount: 0,
        duplicateIds: [],
        imagesWithoutDimensions: 0,
        linksWithoutText: 0,
        inlineAssets: 0,
        suspiciousElements: [],
        accessibility: {
          imagesWithoutAlt: 0,
          buttonsWithoutLabel: 0,
          inputsWithoutLabel: 0,
          tabIndexIssues: 0,
          headingStructure: []
        },
        performance: {
          iframesCount: 0,
          largeTablesCount: 0,
          deepNesting: [],
          excessiveDivs: 0
        }
      };

      // 1. Compter tous les nœuds
      const allNodes = document.querySelectorAll('*');
      data.totalNodes = allNodes.length;

      // 2. Calculer la profondeur maximale
      function getDepth(element) {
        let depth = 0;
        let current = element;
        while (current.parentElement) {
          depth++;
          current = current.parentElement;
        }
        return depth;
      }

      allNodes.forEach(node => {
        const depth = getDepth(node);
        if (depth > data.maxDepth) {
          data.maxDepth = depth;
        }

        // Identifier les imbrications excessives (>20 niveaux)
        if (depth > 20) {
          data.performance.deepNesting.push({
            tag: node.tagName.toLowerCase(),
            depth,
            selector: this.getSelector(node)
          });
        }
      });

      // Helper: générer un sélecteur CSS unique
      function getSelector(element) {
        if (element.id) return `#${element.id}`;
        if (element.className) {
          const classes = Array.from(element.classList).slice(0, 2).join('.');
          return `${element.tagName.toLowerCase()}.${classes}`;
        }
        return element.tagName.toLowerCase();
      }

      // 3. Compter les éléments interactifs
      const interactiveSelectors = 'a, button, input, select, textarea, [onclick], [role="button"], [tabindex]';
      data.interactiveElements = document.querySelectorAll(interactiveSelectors).length;

      // 4. Scripts et styles
      data.scriptsCount = document.querySelectorAll('script').length;
      data.stylesCount = document.querySelectorAll('style, link[rel="stylesheet"]').length;

      // 5. IDs dupliqués
      const ids = {};
      allNodes.forEach(node => {
        if (node.id) {
          if (!ids[node.id]) {
            ids[node.id] = 0;
          }
          ids[node.id]++;
        }
      });
      data.duplicateIds = Object.entries(ids)
        .filter(([id, count]) => count > 1)
        .map(([id, count]) => ({ id, count }));

      // 6. Images sans dimensions
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        const hasWidth = img.hasAttribute('width') || img.style.width;
        const hasHeight = img.hasAttribute('height') || img.style.height;
        if (!hasWidth || !hasHeight) {
          data.imagesWithoutDimensions++;
        }

        // Accessibilité: alt manquant
        if (!img.hasAttribute('alt')) {
          data.accessibility.imagesWithoutAlt++;
        }
      });

      // 7. Liens sans texte
      const links = document.querySelectorAll('a');
      links.forEach(link => {
        const text = link.textContent.trim();
        const ariaLabel = link.getAttribute('aria-label');
        const title = link.getAttribute('title');
        if (!text && !ariaLabel && !title) {
          data.linksWithoutText++;
        }
      });

      // 8. Assets inline
      data.inlineAssets = document.querySelectorAll('style, script:not([src])').length;

      // 9. Accessibilité - Boutons sans label
      const buttons = document.querySelectorAll('button');
      buttons.forEach(button => {
        const text = button.textContent.trim();
        const ariaLabel = button.getAttribute('aria-label');
        const title = button.getAttribute('title');
        if (!text && !ariaLabel && !title) {
          data.accessibility.buttonsWithoutLabel++;
        }
      });

      // 10. Accessibilité - Inputs sans label
      const inputs = document.querySelectorAll('input:not([type="hidden"])');
      inputs.forEach(input => {
        const id = input.id;
        const hasLabel = id && document.querySelector(`label[for="${id}"]`);
        const ariaLabel = input.getAttribute('aria-label');
        const ariaLabelledBy = input.getAttribute('aria-labelledby');
        if (!hasLabel && !ariaLabel && !ariaLabelledBy) {
          data.accessibility.inputsWithoutLabel++;
        }
      });

      // 11. Accessibilité - TabIndex problématiques
      const tabIndexElements = document.querySelectorAll('[tabindex]');
      tabIndexElements.forEach(el => {
        const tabIndex = parseInt(el.getAttribute('tabindex'));
        if (tabIndex > 0) {
          data.accessibility.tabIndexIssues++;
        }
      });

      // 12. Structure des titres (h1-h6)
      for (let i = 1; i <= 6; i++) {
        const headings = document.querySelectorAll(`h${i}`);
        if (headings.length > 0) {
          data.accessibility.headingStructure.push({
            level: i,
            count: headings.length
          });
        }
      }

      // 13. Iframes
      data.performance.iframesCount = document.querySelectorAll('iframe').length;

      // 14. Tables larges
      const tables = document.querySelectorAll('table');
      tables.forEach(table => {
        const rows = table.querySelectorAll('tr').length;
        const cells = table.querySelectorAll('td, th').length;
        if (rows > 100 || cells > 500) {
          data.performance.largeTablesCount++;
        }
      });

      // 15. Divs excessifs (anti-pattern)
      data.performance.excessiveDivs = document.querySelectorAll('div').length;

      // 16. Éléments suspects
      // Script inline avec du code (non CDN)
      const inlineScripts = Array.from(document.querySelectorAll('script:not([src])'));
      inlineScripts.forEach((script, index) => {
        if (script.textContent.length > 500) {
          data.suspiciousElements.push({
            type: 'inline-script-large',
            size: script.textContent.length,
            location: `Script inline #${index + 1}`
          });
        }
      });

      // Styles inline excessifs
      const elementsWithStyle = Array.from(document.querySelectorAll('[style]'));
      if (elementsWithStyle.length > 50) {
        data.suspiciousElements.push({
          type: 'excessive-inline-styles',
          count: elementsWithStyle.length,
          location: 'Multiples éléments avec attribut style'
        });
      }

      // Événements inline (mauvaise pratique)
      const inlineEvents = document.querySelectorAll('[onclick], [onload], [onerror]');
      if (inlineEvents.length > 0) {
        data.suspiciousElements.push({
          type: 'inline-event-handlers',
          count: inlineEvents.length,
          location: 'Gestionnaires d\'événements inline'
        });
      }

      return data;
    });

    return this.enrichAnalysis(analysis);
  }

  /**
   * Enrichit l'analyse avec des recommandations
   */
  enrichAnalysis(analysis) {
    analysis.recommendations = [];

    // Recommandations basées sur la complexité DOM
    if (analysis.totalNodes > 1500) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `DOM très complexe (${analysis.totalNodes} nœuds). Recommandation: réduire à <1500 pour de meilleures performances.`
      });
    } else if (analysis.totalNodes > 800) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `DOM complexe (${analysis.totalNodes} nœuds). Optimisation possible.`
      });
    }

    // Profondeur
    if (analysis.maxDepth > 30) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `Imbrication excessive (${analysis.maxDepth} niveaux). Recommandation: <30 niveaux pour éviter les problèmes de layout.`
      });
    }

    // IDs dupliqués
    if (analysis.duplicateIds.length > 0) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'html-validity',
        message: `${analysis.duplicateIds.length} IDs dupliqués détectés. Violation de la spécification HTML.`
      });
    }

    // Images sans dimensions
    if (analysis.imagesWithoutDimensions > 0) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `${analysis.imagesWithoutDimensions} images sans width/height. Cause de CLS (Cumulative Layout Shift).`
      });
    }

    // Accessibilité
    if (analysis.accessibility.imagesWithoutAlt > 0) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'accessibility',
        message: `${analysis.accessibility.imagesWithoutAlt} images sans attribut alt. Problème d'accessibilité majeur.`
      });
    }

    if (analysis.accessibility.inputsWithoutLabel > 0) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'accessibility',
        message: `${analysis.accessibility.inputsWithoutLabel} champs de formulaire sans label. Inaccessible aux lecteurs d'écran.`
      });
    }

    // Performance
    if (analysis.performance.iframesCount > 5) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `${analysis.performance.iframesCount} iframes détectées. Impact sur les performances et la sécurité.`
      });
    }

    if (analysis.performance.excessiveDivs > analysis.totalNodes * 0.5) {
      analysis.recommendations.push({
        severity: 'low',
        category: 'html-semantics',
        message: `Usage excessif de <div> (${analysis.performance.excessiveDivs}). Privilégier les éléments sémantiques HTML5.`
      });
    }

    return analysis;
  }

  /**
   * Génère un score de qualité DOM (0-100)
   */
  calculateDOMScore(analysis) {
    let score = 100;

    // Pénalités
    if (analysis.totalNodes > 1500) score -= 20;
    else if (analysis.totalNodes > 800) score -= 10;

    if (analysis.maxDepth > 30) score -= 15;
    else if (analysis.maxDepth > 20) score -= 8;

    score -= analysis.duplicateIds.length * 5;
    score -= Math.min(analysis.imagesWithoutDimensions * 2, 20);
    score -= Math.min(analysis.accessibility.imagesWithoutAlt * 3, 20);
    score -= Math.min(analysis.accessibility.inputsWithoutLabel * 3, 15);
    score -= Math.min(analysis.suspiciousElements.length * 2, 10);

    return Math.max(0, Math.min(100, score));
  }
}
