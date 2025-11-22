/**
 * CSS Analyzer
 * Analyse la structure CSS pour identifier les problèmes de performance et de maintenabilité
 */

export class CSSAnalyzer {
  constructor(page) {
    this.page = page;
  }

  /**
   * Analyse complète de la structure CSS
   */
  async analyze() {
    const analysis = await this.page.evaluate(() => {
      const data = {
        totalRules: 0,
        totalSelectors: 0,
        specificSelectors: [],
        heavyFiles: [],
        inlineStyles: 0,
        stylesheets: [],
        selectorComplexity: {
          simple: 0,
          moderate: 0,
          complex: 0,
          veryComplex: 0
        },
        properties: {
          mostUsed: {},
          deprecated: [],
          vendorPrefixes: 0
        },
        mediaQueries: [],
        animations: [],
        fonts: []
      };

      // 1. Compter les styles inline
      data.inlineStyles = document.querySelectorAll('[style]').length;

      // 2. Analyser chaque feuille de style
      const styleSheets = Array.from(document.styleSheets);
      
      styleSheets.forEach((sheet, sheetIndex) => {
        try {
          const sheetInfo = {
            href: sheet.href || 'inline',
            rulesCount: 0,
            selectorsCount: 0,
            mediaQueries: [],
            keyframes: [],
            fontFaces: []
          };

          // Parcourir les règles CSS
          const rules = Array.from(sheet.cssRules || sheet.rules || []);
          sheetInfo.rulesCount = rules.length;

          rules.forEach(rule => {
            // Règles de style normales
            if (rule.type === CSSRule.STYLE_RULE) {
              data.totalRules++;
              
              const selectorText = rule.selectorText;
              const selectors = selectorText.split(',').map(s => s.trim());
              
              selectors.forEach(selector => {
                data.totalSelectors++;
                sheetInfo.selectorsCount++;

                // Calculer la complexité du sélecteur
                const complexity = this.calculateSelectorComplexity(selector);
                
                if (complexity.score > 100) {
                  data.selectorComplexity.veryComplex++;
                  data.specificSelectors.push({
                    selector: selector.substring(0, 100),
                    complexity: complexity.score,
                    file: sheet.href || 'inline',
                    issues: complexity.issues
                  });
                } else if (complexity.score > 50) {
                  data.selectorComplexity.complex++;
                } else if (complexity.score > 20) {
                  data.selectorComplexity.moderate++;
                } else {
                  data.selectorComplexity.simple++;
                }
              });

              // Analyser les propriétés
              const style = rule.style;
              for (let i = 0; i < style.length; i++) {
                const prop = style[i];
                
                // Compter les propriétés les plus utilisées
                if (!data.properties.mostUsed[prop]) {
                  data.properties.mostUsed[prop] = 0;
                }
                data.properties.mostUsed[prop]++;

                // Détecter les préfixes vendeurs
                if (prop.startsWith('-webkit-') || prop.startsWith('-moz-') || 
                    prop.startsWith('-ms-') || prop.startsWith('-o-')) {
                  data.properties.vendorPrefixes++;
                }

                // Propriétés dépréciées
                const deprecated = ['clip', 'zoom', 'filter'].includes(prop);
                if (deprecated && !data.properties.deprecated.includes(prop)) {
                  data.properties.deprecated.push(prop);
                }
              }
            }

            // Media queries
            else if (rule.type === CSSRule.MEDIA_RULE) {
              const mediaQuery = {
                query: rule.media.mediaText,
                rulesCount: rule.cssRules.length
              };
              sheetInfo.mediaQueries.push(mediaQuery);
              data.mediaQueries.push(mediaQuery);
            }

            // Keyframes (animations)
            else if (rule.type === CSSRule.KEYFRAMES_RULE) {
              const animation = {
                name: rule.name,
                keyframesCount: rule.cssRules.length,
                file: sheet.href || 'inline'
              };
              sheetInfo.keyframes.push(animation);
              data.animations.push(animation);
            }

            // Font faces
            else if (rule.type === CSSRule.FONT_FACE_RULE) {
              const font = {
                family: rule.style.fontFamily,
                weight: rule.style.fontWeight,
                style: rule.style.fontStyle,
                src: rule.style.src,
                file: sheet.href || 'inline'
              };
              sheetInfo.fontFaces.push(font);
              data.fonts.push(font);
            }
          });

          data.stylesheets.push(sheetInfo);

        } catch (e) {
          // CORS ou autre erreur d'accès à la feuille de style
          data.stylesheets.push({
            href: sheet.href || 'inline',
            error: 'CORS ou accès refusé',
            rulesCount: 0,
            selectorsCount: 0
          });
        }
      });

      // 3. Trier les propriétés les plus utilisées
      const sortedProps = Object.entries(data.properties.mostUsed)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
      data.properties.mostUsed = Object.fromEntries(sortedProps);

      // 4. Trier les sélecteurs par complexité
      data.specificSelectors.sort((a, b) => b.complexity - a.complexity);
      data.specificSelectors = data.specificSelectors.slice(0, 20);

      return data;

      // Helper function pour calculer la complexité d'un sélecteur
      function calculateSelectorComplexity(selector) {
        let score = 0;
        const issues = [];

        // ID = 100
        const idCount = (selector.match(/#/g) || []).length;
        score += idCount * 100;
        if (idCount > 1) issues.push(`${idCount} IDs`);

        // Classes = 10
        const classCount = (selector.match(/\./g) || []).length;
        score += classCount * 10;
        if (classCount > 3) issues.push(`${classCount} classes`);

        // Attributs = 10
        const attrCount = (selector.match(/\[/g) || []).length;
        score += attrCount * 10;

        // Pseudo-classes = 10
        const pseudoCount = (selector.match(/:/g) || []).length;
        score += pseudoCount * 10;

        // Éléments = 1
        const elemCount = selector.split(/[\s>+~]/).filter(s => s && !s.match(/[#.\[:]/) ).length;
        score += elemCount;

        // Combinateurs (>, +, ~, espace) = 5
        const combinatorCount = (selector.match(/[\s>+~]/g) || []).length;
        score += combinatorCount * 5;
        if (combinatorCount > 4) issues.push(`${combinatorCount} combinateurs`);

        // Sélecteurs universels = 20
        if (selector.includes('*')) {
          score += 20;
          issues.push('Sélecteur universel');
        }

        // Négation :not() = 10
        if (selector.includes(':not(')) {
          score += 10;
          issues.push('Négation :not()');
        }

        return { score, issues };
      }
    });

    return this.enrichAnalysis(analysis);
  }

  /**
   * Enrichit l'analyse avec des recommandations
   */
  enrichAnalysis(analysis) {
    analysis.recommendations = [];

    // Trop de règles CSS
    if (analysis.totalRules > 5000) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `Nombre excessif de règles CSS (${analysis.totalRules}). Recommandation: <5000 pour des performances optimales.`
      });
    } else if (analysis.totalRules > 3000) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `Nombre élevé de règles CSS (${analysis.totalRules}). Envisager la réduction ou le code splitting.`
      });
    }

    // Sélecteurs complexes
    if (analysis.selectorComplexity.veryComplex > 10) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `${analysis.selectorComplexity.veryComplex} sélecteurs très complexes détectés. Impact sur le temps de recalcul des styles.`
      });
    }

    // Styles inline excessifs
    if (analysis.inlineStyles > 50) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'maintainability',
        message: `${analysis.inlineStyles} éléments avec styles inline. Recommandation: externaliser dans des classes CSS.`
      });
    }

    // Préfixes vendeurs
    if (analysis.properties.vendorPrefixes > 20) {
      analysis.recommendations.push({
        severity: 'low',
        category: 'maintainability',
        message: `${analysis.properties.vendorPrefixes} propriétés avec préfixes vendeurs. Envisager l'usage d'Autoprefixer.`
      });
    }

    // Propriétés dépréciées
    if (analysis.properties.deprecated.length > 0) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'compatibility',
        message: `Propriétés dépréciées détectées: ${analysis.properties.deprecated.join(', ')}`
      });
    }

    // Media queries
    if (analysis.mediaQueries.length > 20) {
      analysis.recommendations.push({
        severity: 'low',
        category: 'maintainability',
        message: `${analysis.mediaQueries.length} media queries. Envisager une approche mobile-first pour simplifier.`
      });
    }

    // Fonts
    if (analysis.fonts.length > 5) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `${analysis.fonts.length} polices chargées. Impact sur le temps de chargement et le CLS.`
      });
    }

    return analysis;
  }

  /**
   * Calcule un score de qualité CSS (0-100)
   */
  calculateCSSScore(analysis) {
    let score = 100;

    // Pénalités
    if (analysis.totalRules > 5000) score -= 25;
    else if (analysis.totalRules > 3000) score -= 15;

    score -= Math.min(analysis.selectorComplexity.veryComplex * 2, 20);
    score -= Math.min(analysis.selectorComplexity.complex, 15);
    score -= Math.min(analysis.inlineStyles * 0.2, 15);
    score -= analysis.properties.deprecated.length * 5;
    score -= Math.min(analysis.fonts.length * 2, 10);

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Identifie les fichiers CSS lourds à partir des données réseau
   */
  identifyHeavyFiles(networkData) {
    const cssFiles = networkData.filter(item => 
      item.type === 'stylesheet' || item.url.endsWith('.css')
    );

    return cssFiles
      .filter(file => file.size > 50000) // > 50KB
      .sort((a, b) => b.size - a.size)
      .slice(0, 10)
      .map(file => ({
        url: file.url,
        size: file.size,
        transferSize: file.transferSize,
        loadTime: file.duration,
        recommendation: file.size > 200000 
          ? 'Critique: fichier très lourd, code splitting nécessaire'
          : file.size > 100000
          ? 'Lourd: envisager la minification et la suppression du code inutilisé'
          : 'Modéré: optimisation possible'
      }));
  }
}
