/**
 * JavaScript Analyzer
 * Analyse la structure JavaScript pour identifier les problèmes de performance
 */

export class JSAnalyzer {
  constructor(page) {
    this.page = page;
    this.scriptMetrics = [];
  }

  /**
   * Configure l'écoute des événements de scripts
   */
  async setupListeners() {
    // Écouter les scripts qui se chargent
    await this.page.evaluateOnNewDocument(() => {
      window.__scriptMetrics = [];
      window.__inlineScripts = [];

      // Performance Observer pour les scripts
      if (window.PerformanceObserver) {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.initiatorType === 'script') {
              window.__scriptMetrics.push({
                name: entry.name,
                duration: entry.duration,
                startTime: entry.startTime,
                transferSize: entry.transferSize,
                encodedBodySize: entry.encodedBodySize,
                decodedBodySize: entry.decodedBodySize
              });
            }
          }
        });
        observer.observe({ entryTypes: ['resource'] });
      }

      // Capturer les scripts inline
      const originalAppendChild = Element.prototype.appendChild;
      Element.prototype.appendChild = function(child) {
        if (child.tagName === 'SCRIPT' && !child.src) {
          window.__inlineScripts.push({
            content: child.textContent,
            size: child.textContent.length,
            timestamp: Date.now()
          });
        }
        return originalAppendChild.call(this, child);
      };
    });
  }

  /**
   * Analyse complète de la structure JavaScript
   */
  async analyze() {
    const analysis = await this.page.evaluate(() => {
      const data = {
        files: [],
        totalEvaluationTime: 0,
        blockingScripts: [],
        inlineScripts: 0,
        unminifiedScripts: [],
        externalScripts: 0,
        deferredScripts: 0,
        asyncScripts: 0,
        moduleScripts: 0,
        errors: [],
        libraries: {
          detected: [],
          versions: {}
        }
      };

      // 1. Analyser tous les éléments <script>
      const scripts = Array.from(document.querySelectorAll('script'));
      
      scripts.forEach((script, index) => {
        const scriptInfo = {
          index,
          src: script.src || null,
          isInline: !script.src,
          isAsync: script.async,
          isDefer: script.defer,
          isModule: script.type === 'module',
          isNoModule: script.hasAttribute('nomodule'),
          integrity: script.integrity || null,
          crossOrigin: script.crossOrigin || null
        };

        // Script inline
        if (!script.src) {
          data.inlineScripts++;
          scriptInfo.size = script.textContent.length;
          scriptInfo.content = script.textContent.substring(0, 200); // Aperçu

          // Détecter si non minifié (présence de commentaires, espaces excessifs)
          const hasComments = /\/\*[\s\S]*?\*\/|\/\/.*$/m.test(script.textContent);
          const hasExcessiveWhitespace = script.textContent.split('\n').length > 10;
          
          if ((hasComments || hasExcessiveWhitespace) && script.textContent.length > 500) {
            scriptInfo.isMinified = false;
            data.unminifiedScripts.push({
              type: 'inline',
              index,
              size: script.textContent.length,
              reason: hasComments ? 'Commentaires présents' : 'Code non minifié'
            });
          } else {
            scriptInfo.isMinified = true;
          }
        } else {
          data.externalScripts++;
          
          // Déterminer si le script est bloquant
          if (!script.async && !script.defer && !script.type === 'module') {
            data.blockingScripts.push({
              src: script.src,
              position: script.compareDocumentPosition(document.body) & Node.DOCUMENT_POSITION_FOLLOWING ? 'head' : 'body'
            });
          }

          if (script.async) data.asyncScripts++;
          if (script.defer) data.deferredScripts++;
          if (script.type === 'module') data.moduleScripts++;
        }

        data.files.push(scriptInfo);
      });

      // 2. Récupérer les métriques de performance pour les scripts
      const scriptResources = window.__scriptMetrics || [];
      scriptResources.forEach(resource => {
        const file = data.files.find(f => f.src === resource.name);
        if (file) {
          file.loadTime = Math.round(resource.duration);
          file.transferSize = resource.transferSize;
          file.size = resource.decodedBodySize;
          data.totalEvaluationTime += resource.duration;
        }
      });

      // 3. Détecter les bibliothèques JavaScript connues
      const libraries = [
        { name: 'jQuery', check: () => typeof window.jQuery !== 'undefined', version: () => window.jQuery?.fn?.jquery },
        { name: 'React', check: () => typeof window.React !== 'undefined', version: () => window.React?.version },
        { name: 'Vue', check: () => typeof window.Vue !== 'undefined', version: () => window.Vue?.version },
        { name: 'Angular', check: () => typeof window.angular !== 'undefined', version: () => window.angular?.version?.full },
        { name: 'Lodash', check: () => typeof window._ !== 'undefined' && window._?.VERSION, version: () => window._?.VERSION },
        { name: 'Moment.js', check: () => typeof window.moment !== 'undefined', version: () => window.moment?.version },
        { name: 'Bootstrap', check: () => typeof window.bootstrap !== 'undefined', version: () => window.bootstrap?.Tooltip?.VERSION },
        { name: 'Three.js', check: () => typeof window.THREE !== 'undefined', version: () => window.THREE?.REVISION },
        { name: 'D3', check: () => typeof window.d3 !== 'undefined', version: () => window.d3?.version },
        { name: 'Chart.js', check: () => typeof window.Chart !== 'undefined', version: () => window.Chart?.version },
        { name: 'GSAP', check: () => typeof window.gsap !== 'undefined', version: () => window.gsap?.version },
        { name: 'Axios', check: () => typeof window.axios !== 'undefined', version: () => window.axios?.VERSION }
      ];

      libraries.forEach(lib => {
        try {
          if (lib.check()) {
            data.libraries.detected.push(lib.name);
            const version = lib.version();
            if (version) {
              data.libraries.versions[lib.name] = version;
            }
          }
        } catch (e) {
          // Erreur lors de la détection
        }
      });

      // 4. Scripts inline capturés
      const inlineScriptsData = window.__inlineScripts || [];
      data.dynamicInlineScripts = inlineScriptsData.length;

      // 5. Analyser les erreurs JavaScript globales
      // (Ceci devrait être collecté via page.on('pageerror') dans Puppeteer)

      return data;
    });

    return this.enrichAnalysis(analysis);
  }

  /**
   * Collecte les erreurs d'exécution JavaScript
   */
  async collectErrors() {
    const errors = [];
    
    this.page.on('pageerror', error => {
      errors.push({
        message: error.message,
        stack: error.stack,
        timestamp: Date.now()
      });
    });

    return errors;
  }

  /**
   * Analyse les fonctions "hot" (intensives en CPU)
   */
  async analyzeHotFunctions() {
    // Utiliser le profiler de Chrome DevTools si disponible
    try {
      const client = await this.page.target().createCDPSession();
      
      await client.send('Profiler.enable');
      await client.send('Profiler.start');
      
      // Attendre un moment pour capturer l'activité
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const { profile } = await client.send('Profiler.stop');
      
      // Analyser le profil pour trouver les fonctions chaudes
      const hotFunctions = this.extractHotFunctions(profile);
      
      await client.detach();
      
      return hotFunctions;
    } catch (e) {
      return [];
    }
  }

  /**
   * Extrait les fonctions "hot" du profil CPU
   */
  extractHotFunctions(profile) {
    const functions = new Map();
    
    // Parcourir les nœuds du profil
    profile.nodes.forEach(node => {
      const functionName = node.callFrame.functionName || '(anonymous)';
      const url = node.callFrame.url;
      const selfTime = node.hitCount || 0;
      
      if (selfTime > 0 && url && !url.startsWith('extensions::')) {
        const key = `${functionName}@${url}`;
        if (!functions.has(key)) {
          functions.set(key, {
            name: functionName,
            url,
            selfTime: 0,
            totalTime: 0
          });
        }
        
        const func = functions.get(key);
        func.selfTime += selfTime;
      }
    });
    
    // Convertir en tableau et trier
    return Array.from(functions.values())
      .sort((a, b) => b.selfTime - a.selfTime)
      .slice(0, 10)
      .map(func => ({
        name: func.name,
        url: func.url.substring(func.url.lastIndexOf('/') + 1),
        selfTime: func.selfTime,
        percentage: 0 // Sera calculé plus tard
      }));
  }

  /**
   * Enrichit l'analyse avec des recommandations
   */
  enrichAnalysis(analysis) {
    analysis.recommendations = [];

    // Scripts bloquants
    if (analysis.blockingScripts.length > 0) {
      const headBlocking = analysis.blockingScripts.filter(s => s.position === 'head').length;
      if (headBlocking > 0) {
        analysis.recommendations.push({
          severity: 'high',
          category: 'performance',
          message: `${headBlocking} script(s) bloquant(s) dans <head>. Ajouter defer ou async pour améliorer le FCP.`
        });
      }
    }

    // Scripts inline non minifiés
    if (analysis.unminifiedScripts.length > 0) {
      const totalUnminifiedSize = analysis.unminifiedScripts.reduce((sum, s) => sum + s.size, 0);
      analysis.recommendations.push({
        severity: 'medium',
        category: 'performance',
        message: `${analysis.unminifiedScripts.length} script(s) inline non minifié(s) (${Math.round(totalUnminifiedSize / 1024)} KB). Minifier le code.`
      });
    }

    // Trop de scripts inline
    if (analysis.inlineScripts > 5) {
      analysis.recommendations.push({
        severity: 'medium',
        category: 'maintainability',
        message: `${analysis.inlineScripts} scripts inline détectés. Recommandation: externaliser dans des fichiers .js pour le caching.`
      });
    }

    // Bibliothèques multiples
    if (analysis.libraries.detected.length > 5) {
      analysis.recommendations.push({
        severity: 'low',
        category: 'performance',
        message: `${analysis.libraries.detected.length} bibliothèques détectées. Vérifier qu'elles sont toutes nécessaires.`
      });
    }

    // Temps d'évaluation total
    if (analysis.totalEvaluationTime > 2000) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `Temps d'évaluation JavaScript total: ${Math.round(analysis.totalEvaluationTime)} ms. Recommandation: <2000ms.`
      });
    }

    // Pas de scripts async/defer
    if (analysis.externalScripts > 3 && analysis.asyncScripts === 0 && analysis.deferredScripts === 0) {
      analysis.recommendations.push({
        severity: 'high',
        category: 'performance',
        message: `Aucun script async/defer détecté. Tous les scripts bloquent le rendu de la page.`
      });
    }

    return analysis;
  }

  /**
   * Calcule un score de qualité JavaScript (0-100)
   */
  calculateJSScore(analysis) {
    let score = 100;

    // Pénalités
    score -= analysis.blockingScripts.filter(s => s.position === 'head').length * 10;
    score -= Math.min(analysis.unminifiedScripts.length * 5, 20);
    score -= Math.min(analysis.inlineScripts * 2, 15);
    
    if (analysis.totalEvaluationTime > 3000) score -= 25;
    else if (analysis.totalEvaluationTime > 2000) score -= 15;
    else if (analysis.totalEvaluationTime > 1000) score -= 8;

    if (analysis.externalScripts > 3 && analysis.asyncScripts === 0 && analysis.deferredScripts === 0) {
      score -= 15;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Analyse les scripts par poids
   */
  analyzeByWeight(networkData) {
    const jsFiles = networkData.filter(item => 
      item.type === 'script' || item.url.endsWith('.js')
    );

    return jsFiles
      .filter(file => file.size > 30000) // > 30KB
      .sort((a, b) => b.size - a.size)
      .slice(0, 10)
      .map(file => ({
        url: file.url,
        size: file.size,
        transferSize: file.transferSize,
        loadTime: file.duration,
        isThirdParty: this.isThirdParty(file.url),
        recommendation: file.size > 300000 
          ? 'Critique: fichier très lourd, code splitting nécessaire'
          : file.size > 150000
          ? 'Lourd: envisager la minification et le tree-shaking'
          : 'Modéré: optimisation possible'
      }));
  }

  /**
   * Détermine si une URL est tierce
   */
  isThirdParty(url) {
    const thirdPartyDomains = [
      'google-analytics.com',
      'googletagmanager.com',
      'facebook.net',
      'doubleclick.net',
      'cdn.jsdelivr.net',
      'unpkg.com',
      'cdnjs.cloudflare.com',
      'ajax.googleapis.com'
    ];

    return thirdPartyDomains.some(domain => url.includes(domain));
  }
}
