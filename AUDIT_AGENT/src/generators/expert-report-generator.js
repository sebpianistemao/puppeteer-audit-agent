/**
 * Expert Report Generator - Version Professionnelle
 * Génère un rapport Markdown exhaustif en 16 sections
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { formatBytes, formatTime, getScoreEmoji } from '../utils.js';
import { NetworkWaterfallGenerator } from '../utils/waterfall.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ExpertReportGenerator {
  constructor(auditData) {
    this.auditData = auditData;
    this.waterfallGenerator = new NetworkWaterfallGenerator();
  }

  /**
   * Génère le rapport complet
   */
  async generate() {
    const sections = [
      this.section1_ExecutiveSummary(),
      this.section2_LighthouseScores(),
      this.section3_CoreWebVitals(),
      this.section4_PerformanceTimeline(),
      this.section5_LongTasks(),
      this.section6_NetworkWaterfall(),
      this.section7_NetworkAnalysis(),
      this.section8_CoverageAnalysis(),
      this.section9_DOMStructure(),
      this.section10_CSSStructure(),
      this.section11_JSStructure(),
      this.section12_ConsoleAnalysis(),
      this.section13_LighthouseOpportunities(),
      this.section14_LighthouseDiagnostics(),
      this.section15_LighthouseAllAudits(),
      this.section16_Recommendations()
    ];

    return sections.join('\n\n');
  }

  /**
   * SECTION 1: Résumé Exécutif
   */
  section1_ExecutiveSummary() {
    const { url, date, lighthouse } = this.auditData;
    const timestamp = date.toLocaleString('fr-FR');
    
    let summary = `# 📊 AUDIT DE PERFORMANCE WEB - RAPPORT EXPERT\n\n`;
    summary += `**URL auditée:** ${url}\n`;
    summary += `**Date:** ${timestamp}\n`;
    summary += `**Agent:** Puppeteer Audit Agent v2.0 (Expert Mode)\n\n`;
    summary += `---\n\n`;
    summary += `## 🎯 RÉSUMÉ EXÉCUTIF\n\n`;

    // Scores globaux
    if (lighthouse?.scores) {
      summary += `### Scores Lighthouse\n\n`;
      for (const [category, data] of Object.entries(lighthouse.scores)) {
        const emoji = getScoreEmoji(data.score);
        summary += `- **${data.title}**: ${emoji} ${data.score}/100\n`;
      }
      summary += `\n`;
    }

    // Core Web Vitals
    if (this.auditData.metrics) {
      summary += `### Core Web Vitals\n\n`;
      const { lcp, cls, fcp } = this.auditData.metrics;
      
      if (lcp) {
        const lcpStatus = lcp < 2500 ? '🟢 BON' : lcp < 4000 ? '🟠 MOYEN' : '🔴 MAUVAIS';
        summary += `- **LCP** (Largest Contentful Paint): ${lcpStatus} - ${Math.round(lcp)}ms\n`;
      }
      if (cls !== null && cls !== undefined) {
        const clsStatus = cls < 0.1 ? '🟢 BON' : cls < 0.25 ? '🟠 MOYEN' : '🔴 MAUVAIS';
        summary += `- **CLS** (Cumulative Layout Shift): ${clsStatus} - ${cls.toFixed(3)}\n`;
      }
      if (fcp) {
        const fcpStatus = fcp < 1800 ? '🟢 BON' : fcp < 3000 ? '🟠 MOYEN' : '🔴 MAUVAIS';
        summary += `- **FCP** (First Contentful Paint): ${fcpStatus} - ${Math.round(fcp)}ms\n`;
      }
    }

    // Problèmes critiques détectés
    summary += `\n### ⚠️ Problèmes Critiques Détectés\n\n`;
    const criticalIssues = this.identifyCriticalIssues();
    if (criticalIssues.length > 0) {
      criticalIssues.forEach(issue => {
        summary += `- ${issue}\n`;
      });
    } else {
      summary += `✅ Aucun problème critique détecté\n`;
    }

    return summary;
  }

  /**
   * SECTION 2: Scores Lighthouse Détaillés
   */
  section2_LighthouseScores() {
    let section = `## 🔦 SCORES LIGHTHOUSE DÉTAILLÉS\n\n`;

    if (!this.auditData.lighthouse?.scores) {
      return section + `Données Lighthouse non disponibles.\n`;
    }

    for (const [categoryId, categoryData] of Object.entries(this.auditData.lighthouse.scores)) {
      const emoji = getScoreEmoji(categoryData.score);
      section += `### ${emoji} ${categoryData.title} - ${categoryData.score}/100\n\n`;
      section += `${categoryData.description}\n\n`;
      
      // Barre de progression visuelle
      const barLength = 50;
      const filledLength = Math.round((categoryData.score / 100) * barLength);
      const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
      section += `\`\`\`\n${bar} ${categoryData.score}%\n\`\`\`\n\n`;
    }

    return section;
  }

  /**
   * SECTION 3: Core Web Vitals Approfondis
   */
  section3_CoreWebVitals() {
    let section = `## 💓 CORE WEB VITALS - ANALYSE APPROFONDIE\n\n`;

    const metrics = this.auditData.lighthouse?.metrics || this.auditData.metrics;
    if (!metrics) {
      return section + `Données métriques non disponibles.\n`;
    }

    section += `| Métrique | Valeur | Seuil BON | Seuil MOYEN | Status |\n`;
    section += `|----------|--------|-----------|-------------|--------|\n`;

    // LCP
    if (metrics.lcp) {
      const status = metrics.lcp < 2500 ? '🟢 BON' : metrics.lcp < 4000 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **LCP** (Largest Contentful Paint) | ${Math.round(metrics.lcp)}ms | <2500ms | <4000ms | ${status} |\n`;
    }

    // FID / TBT
    if (metrics.fid) {
      const status = metrics.fid < 100 ? '🟢 BON' : metrics.fid < 300 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **FID** (First Input Delay) | ${Math.round(metrics.fid)}ms | <100ms | <300ms | ${status} |\n`;
    }
    if (metrics.tbt) {
      const status = metrics.tbt < 200 ? '🟢 BON' : metrics.tbt < 600 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **TBT** (Total Blocking Time) | ${Math.round(metrics.tbt)}ms | <200ms | <600ms | ${status} |\n`;
    }

    // CLS
    if (metrics.cls !== null && metrics.cls !== undefined) {
      const status = metrics.cls < 0.1 ? '🟢 BON' : metrics.cls < 0.25 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **CLS** (Cumulative Layout Shift) | ${metrics.cls.toFixed(3)} | <0.1 | <0.25 | ${status} |\n`;
    }

    // FCP
    if (metrics.fcp) {
      const status = metrics.fcp < 1800 ? '🟢 BON' : metrics.fcp < 3000 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **FCP** (First Contentful Paint) | ${Math.round(metrics.fcp)}ms | <1800ms | <3000ms | ${status} |\n`;
    }

    // SI
    if (metrics.si || metrics.speedIndex) {
      const si = metrics.si || metrics.speedIndex;
      const status = si < 3400 ? '🟢 BON' : si < 5800 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **SI** (Speed Index) | ${Math.round(si)}ms | <3400ms | <5800ms | ${status} |\n`;
    }

    // TTI
    if (metrics.tti) {
      const status = metrics.tti < 3800 ? '🟢 BON' : metrics.tti < 7300 ? '🟠 À AMÉLIORER' : '🔴 MAUVAIS';
      section += `| **TTI** (Time to Interactive) | ${Math.round(metrics.tti)}ms | <3800ms | <7300ms | ${status} |\n`;
    }

    section += `\n`;
    section += `### 📖 Explications\n\n`;
    section += `- **LCP**: Temps pour afficher le plus grand élément de contenu visible\n`;
    section += `- **FID**: Délai avant que la page ne réponde à la première interaction\n`;
    section += `- **TBT**: Temps total où le thread principal est bloqué\n`;
    section += `- **CLS**: Instabilité visuelle due aux déplacements d'éléments\n`;
    section += `- **FCP**: Temps pour afficher le premier pixel de contenu\n`;
    section += `- **SI**: Vitesse à laquelle le contenu est visuellement affiché\n`;
    section += `- **TTI**: Temps jusqu'à ce que la page soit pleinement interactive\n`;

    return section;
  }

  /**
   * SECTION 4: Timeline du Navigateur
   */
  section4_PerformanceTimeline() {
    let section = `## ⏱️ TIMELINE DU NAVIGATEUR (Performance API)\n\n`;

    const timeline = this.auditData.performanceTimeline;
    if (!timeline) {
      return section + `Données de timeline non disponibles.\n`;
    }

    // Navigation Timing
    if (timeline.navigation) {
      section += `### Navigation Timing\n\n`;
      const nav = timeline.navigation;
      
      section += `| Phase | Durée (ms) |\n`;
      section += `|-------|------------|\n`;
      section += `| DNS Lookup | ${Math.round(nav.dnsTime)} |\n`;
      section += `| TCP Connection | ${Math.round(nav.tcpTime)} |\n`;
      section += `| TLS Handshake | ${Math.round(nav.tlsTime)} |\n`;
      section += `| Request | ${Math.round(nav.requestTime)} |\n`;
      section += `| Response | ${Math.round(nav.responseTime)} |\n`;
      section += `| DOM Interactive | ${Math.round(nav.domInteractiveTime)} |\n`;
      section += `| DOM Content Loaded | ${Math.round(nav.domContentLoadedTime)} |\n`;
      section += `| DOM Complete | ${Math.round(nav.domCompleteTime)} |\n`;
      section += `| Load Event | ${Math.round(nav.loadEventTime)} |\n`;
      section += `| **TOTAL** | **${Math.round(nav.totalTime)}** |\n\n`;

      section += `**Type de navigation:** ${nav.type}\n`;
      section += `**Redirections:** ${nav.redirectCount}\n`;
      section += `**Taille transférée:** ${formatBytes(nav.transferSize)}\n`;
      section += `**Taille décodée:** ${formatBytes(nav.decodedBodySize)}\n\n`;
    }

    // Paint Events
    if (timeline.paints && timeline.paints.length > 0) {
      section += `### Paint Events\n\n`;
      timeline.paints.forEach(paint => {
        section += `- **${paint.name}**: ${Math.round(paint.startTime)}ms\n`;
      });
      section += `\n`;
    }

    // Marks & Measures personnalisés
    if (timeline.marks && timeline.marks.length > 0) {
      section += `### Performance Marks (Repères personnalisés)\n\n`;
      timeline.marks.slice(0, 10).forEach(mark => {
        section += `- ${mark.name} @ ${Math.round(mark.startTime)}ms\n`;
      });
      section += `\n`;
    }

    if (timeline.measures && timeline.measures.length > 0) {
      section += `### Performance Measures (Mesures personnalisées)\n\n`;
      timeline.measures.slice(0, 10).forEach(measure => {
        section += `- ${measure.name}: ${Math.round(measure.duration)}ms (démarré à ${Math.round(measure.startTime)}ms)\n`;
      });
      section += `\n`;
    }

    return section;
  }

  /**
   * SECTION 5: Long Tasks (Tâches Bloquantes)
   */
  section5_LongTasks() {
    let section = `## 🐌 LONG TASKS (Tâches Bloquantes > 50ms)\n\n`;

    const longTasks = this.auditData.performanceTimeline?.longTasks;
    if (!longTasks || longTasks.length === 0) {
      return section + `✅ Aucune Long Task détectée ! Excellent pour la réactivité.\n`;
    }

    section += `**Total:** ${longTasks.length} tâches bloquantes détectées\n`;
    const totalDuration = longTasks.reduce((sum, task) => sum + task.duration, 0);
    section += `**Durée totale:** ${Math.round(totalDuration)}ms\n\n`;

    if (totalDuration > 500) {
      section += `⚠️ **ATTENTION**: Temps de blocage important, impact sur l'interactivité !\n\n`;
    }

    section += `### Top 10 Long Tasks\n\n`;
    section += `| Début (ms) | Durée (ms) | Attribution |\n`;
    section += `|------------|------------|-------------|\n`;

    const top10 = [...longTasks]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10);

    top10.forEach(task => {
      const attribution = task.attribution?.[0]?.containerName || 'unknown';
      section += `| ${Math.round(task.startTime)} | **${Math.round(task.duration)}** | ${attribution} |\n`;
    });

    section += `\n`;
    section += `### Recommandations\n\n`;
    section += `- Diviser les tâches longues en chunks plus petits\n`;
    section += `- Utiliser \`requestIdleCallback()\` pour les tâches non urgentes\n`;
    section += `- Décharger les calculs intensifs vers des Web Workers\n`;

    return section;
  }

  /**
   * SECTION 6: Waterfall Réseau Textuel
   */
  section6_NetworkWaterfall() {
    let section = `## 🌊 WATERFALL RÉSEAU (Visualisation Textuelle)\n\n`;

    const resources = this.auditData.performanceTimeline?.resources;
    if (!resources || resources.length === 0) {
      return section + `Données réseau non disponibles.\n`;
    }

    section += this.waterfallGenerator.generate(resources, {
      maxResources: 30,
      minDuration: 20,
      groupByType: true
    });

    section += `\n\n`;
    
    // Résumé réseau
    const summary = this.waterfallGenerator.generateNetworkSummary(resources);
    section += this.waterfallGenerator.formatNetworkSummary(summary);

    return section;
  }

  /**
   * SECTION 7: Analyse Réseau Détaillée
   */
  section7_NetworkAnalysis() {
    let section = `## 📡 ANALYSE RÉSEAU DÉTAILLÉE\n\n`;

    // Utiliser les données réseau déjà collectées
    const { networkIssues, bundles } = this.auditData;

    // Erreurs réseau
    section += `### Erreurs et Problèmes\n\n`;
    section += `| Type | Nombre |\n`;
    section += `|------|--------|\n`;
    section += `| Erreurs 404 | ${networkIssues.errors404.length} |\n`;
    section += `| Erreurs 500+ | ${networkIssues.errors500.length} |\n`;
    section += `| Erreurs CORS | ${networkIssues.corsErrors.length} |\n`;
    section += `| Requêtes lentes (>300ms) | ${networkIssues.slowRequests.length} |\n\n`;

    // Détail des 404
    if (networkIssues.errors404.length > 0) {
      section += `#### 🔴 Erreurs 404 (Ressources manquantes)\n\n`;
      networkIssues.errors404.forEach(error => {
        section += `- \`${error.url}\` (${error.status})\n`;
      });
      section += `\n`;
    }

    // Images lourdes
    if (networkIssues.heavyImages.length > 0) {
      section += `### 🖼️ Images Lourdes (>${formatBytes(300000)})\n\n`;
      networkIssues.heavyImages.slice(0, 10).forEach(img => {
        section += `- ${formatBytes(img.size)} - \`${img.url}\`\n`;
      });
      section += `\n`;
    }

    // Scripts lourds
    if (networkIssues.heavyScripts.length > 0) {
      section += `### 📜 Scripts Lourds\n\n`;
      networkIssues.heavyScripts.slice(0, 10).forEach(script => {
        section += `- ${formatBytes(script.size)} - \`${script.url}\`\n`;
      });
      section += `\n`;
    }

    // Bundles
    section += `### 📦 Bundles (Totaux par Type)\n\n`;
    section += `| Type | Taille | Nombre de fichiers |\n`;
    section += `|------|--------|--------------------|\n`;
    section += `| JavaScript | ${formatBytes(bundles.totalJS)} | - |\n`;
    section += `| CSS | ${formatBytes(bundles.totalCSS)} | - |\n`;
    section += `| Images | ${formatBytes(bundles.totalImages)} | - |\n`;

    return section;
  }

  /**
   * SECTION 8: Coverage CSS/JS Complet
   */
  section8_CoverageAnalysis() {
    let section = `## 📊 COVERAGE CSS/JS (Code Utilisé vs Inutilisé)\n\n`;

    const coverage = this.auditData.coverage;
    if (!coverage || (!coverage.css && !coverage.js)) {
      return section + `Données de coverage non disponibles.\n`;
    }

    // CSS Coverage
    if (coverage.css && coverage.css.length > 0) {
      section += `### CSS Coverage\n\n`;
      
      const cssSummary = {
        totalBytes: coverage.css.reduce((sum, f) => sum + f.totalBytes, 0),
        usedBytes: coverage.css.reduce((sum, f) => sum + f.usedBytes, 0),
        unusedBytes: coverage.css.reduce((sum, f) => sum + f.unusedBytes, 0)
      };
      const cssUsagePercent = cssSummary.totalBytes > 0 
        ? Math.round((cssSummary.usedBytes / cssSummary.totalBytes) * 100)
        : 0;

      section += `**Fichiers analysés:** ${coverage.css.length}\n`;
      section += `**Taille totale:** ${formatBytes(cssSummary.totalBytes)}\n`;
      section += `**Code utilisé:** ${formatBytes(cssSummary.usedBytes)} (${cssUsagePercent}%)\n`;
      section += `**Code inutilisé:** ${formatBytes(cssSummary.unusedBytes)} (${100 - cssUsagePercent}%)\n\n`;

      // Détails par fichier
      const worstCSS = [...coverage.css]
        .filter(f => !f.isInline)
        .sort((a, b) => b.unusedBytes - a.unusedBytes)
        .slice(0, 5);

      if (worstCSS.length > 0) {
        section += `#### Top 5 fichiers CSS avec le plus de code inutilisé\n\n`;
        worstCSS.forEach(file => {
          section += `**${file.url}**\n`;
          section += `- Taille: ${formatBytes(file.totalBytes)}\n`;
          section += `- Inutilisé: ${formatBytes(file.unusedBytes)} (${file.percentageUnused}%)\n`;
          section += `- Recommandation: ${file.recommendation}\n\n`;
        });
      }
    }

    // JS Coverage
    if (coverage.js && coverage.js.length > 0) {
      section += `### JavaScript Coverage\n\n`;
      
      const jsSummary = {
        totalBytes: coverage.js.reduce((sum, f) => sum + f.totalBytes, 0),
        usedBytes: coverage.js.reduce((sum, f) => sum + f.usedBytes, 0),
        unusedBytes: coverage.js.reduce((sum, f) => sum + f.unusedBytes, 0)
      };
      const jsUsagePercent = jsSummary.totalBytes > 0 
        ? Math.round((jsSummary.usedBytes / jsSummary.totalBytes) * 100)
        : 0;

      section += `**Fichiers analysés:** ${coverage.js.length}\n`;
      section += `**Taille totale:** ${formatBytes(jsSummary.totalBytes)}\n`;
      section += `**Code utilisé:** ${formatBytes(jsSummary.usedBytes)} (${jsUsagePercent}%)\n`;
      section += `**Code inutilisé:** ${formatBytes(jsSummary.unusedBytes)} (${100 - jsUsagePercent}%)\n\n`;

      // Détails par fichier
      const worstJS = [...coverage.js]
        .filter(f => !f.isInline)
        .sort((a, b) => b.unusedBytes - a.unusedBytes)
        .slice(0, 5);

      if (worstJS.length > 0) {
        section += `#### Top 5 fichiers JS avec le plus de code inutilisé\n\n`;
        worstJS.forEach(file => {
          section += `**${file.url}**\n`;
          section += `- Taille: ${formatBytes(file.totalBytes)}\n`;
          section += `- Inutilisé: ${formatBytes(file.unusedBytes)} (${file.percentageUnused}%)\n`;
          section += `- Tiers: ${file.isThirdParty ? 'Oui' : 'Non'}\n`;
          section += `- Recommandation: ${file.recommendation}\n\n`;
        });
      }
    }

    return section;
  }

  /**
   * SECTION 9: Structure DOM
   */
  section9_DOMStructure() {
    let section = `## 🏗️ STRUCTURE DOM\n\n`;

    const dom = this.auditData.dom;
    if (!dom) {
      return section + `Données DOM non disponibles.\n`;
    }

    section += `### Statistiques Globales\n\n`;
    section += `| Métrique | Valeur | Recommandation |\n`;
    section += `|----------|--------|----------------|\n`;
    section += `| Total nœuds | ${dom.totalNodes} | <1500 |\n`;
    section += `| Profondeur maximale | ${dom.maxDepth} | <30 |\n`;
    section += `| Éléments interactifs | ${dom.interactiveElements} | - |\n`;
    section += `| Scripts | ${dom.scriptsCount} | <10 |\n`;
    section += `| Styles | ${dom.stylesCount} | <5 |\n\n`;

    // Problèmes détectés
    section += `### Problèmes Détectés\n\n`;
    section += `| Problème | Nombre |\n`;
    section += `|----------|--------|\n`;
    section += `| IDs dupliqués | ${dom.duplicateIds.length} |\n`;
    section += `| Images sans dimensions | ${dom.imagesWithoutDimensions} |\n`;
    section += `| Liens sans texte | ${dom.linksWithoutText} |\n`;
    section += `| Assets inline | ${dom.inlineAssets} |\n\n`;

    // Accessibilité
    if (dom.accessibility) {
      section += `### Accessibilité\n\n`;
      section += `| Problème | Nombre |\n`;
      section += `|----------|--------|\n`;
      section += `| Images sans alt | ${dom.accessibility.imagesWithoutAlt} |\n`;
      section += `| Boutons sans label | ${dom.accessibility.buttonsWithoutLabel} |\n`;
      section += `| Inputs sans label | ${dom.accessibility.inputsWithoutLabel} |\n`;
      section += `| Problèmes tabindex | ${dom.accessibility.tabIndexIssues} |\n\n`;
    }

    // Recommandations
    if (dom.recommendations && dom.recommendations.length > 0) {
      section += `### 💡 Recommandations\n\n`;
      dom.recommendations.slice(0, 5).forEach(rec => {
        const emoji = rec.severity === 'high' ? '🔴' : rec.severity === 'medium' ? '🟠' : '🟡';
        section += `${emoji} **[${rec.category}]** ${rec.message}\n\n`;
      });
    }

    return section;
  }

  /**
   * SECTION 10: Structure CSS
   */
  section10_CSSStructure() {
    let section = `## 🎨 STRUCTURE CSS\n\n`;

    const css = this.auditData.cssStructure;
    if (!css) {
      return section + `Données CSS non disponibles.\n`;
    }

    section += `### Statistiques\n\n`;
    section += `- **Total règles CSS:** ${css.totalRules}\n`;
    section += `- **Total sélecteurs:** ${css.totalSelectors}\n`;
    section += `- **Styles inline:** ${css.inlineStyles}\n`;
    section += `- **Feuilles de style:** ${css.stylesheets?.length || 0}\n\n`;

    // Complexité des sélecteurs
    if (css.selectorComplexity) {
      section += `### Complexité des Sélecteurs\n\n`;
      section += `| Catégorie | Nombre |\n`;
      section += `|-----------|--------|\n`;
      section += `| Simples | ${css.selectorComplexity.simple} |\n`;
      section += `| Modérés | ${css.selectorComplexity.moderate} |\n`;
      section += `| Complexes | ${css.selectorComplexity.complex} |\n`;
      section += `| Très complexes | ${css.selectorComplexity.veryComplex} |\n\n`;
    }

    // Sélecteurs les plus complexes
    if (css.specificSelectors && css.specificSelectors.length > 0) {
      section += `### Top 5 Sélecteurs les Plus Complexes\n\n`;
      css.specificSelectors.slice(0, 5).forEach(sel => {
        section += `- **Score: ${sel.complexity}** - \`${sel.selector}\`\n`;
        if (sel.issues && sel.issues.length > 0) {
          section += `  - Issues: ${sel.issues.join(', ')}\n`;
        }
      });
      section += `\n`;
    }

    // Media queries
    if (css.mediaQueries && css.mediaQueries.length > 0) {
      section += `### Media Queries (${css.mediaQueries.length})\n\n`;
      css.mediaQueries.slice(0, 5).forEach(mq => {
        section += `- \`${mq.query}\` (${mq.rulesCount} règles)\n`;
      });
      section += `\n`;
    }

    // Animations
    if (css.animations && css.animations.length > 0) {
      section += `### Animations CSS (${css.animations.length})\n\n`;
      css.animations.forEach(anim => {
        section += `- **${anim.name}** (${anim.keyframesCount} keyframes)\n`;
      });
      section += `\n`;
    }

    // Polices
    if (css.fonts && css.fonts.length > 0) {
      section += `### Polices Chargées (${css.fonts.length})\n\n`;
      css.fonts.forEach(font => {
        section += `- ${font.family || 'unknown'} (${font.weight || 'normal'}, ${font.style || 'normal'})\n`;
      });
      section += `\n`;
    }

    // Recommandations
    if (css.recommendations && css.recommendations.length > 0) {
      section += `### 💡 Recommandations CSS\n\n`;
      css.recommendations.forEach(rec => {
        const emoji = rec.severity === 'high' ? '🔴' : rec.severity === 'medium' ? '🟠' : '🟡';
        section += `${emoji} ${rec.message}\n\n`;
      });
    }

    return section;
  }

  /**
   * SECTION 11: Structure JavaScript
   */
  section11_JSStructure() {
    let section = `## ⚙️ STRUCTURE JAVASCRIPT\n\n`;

    const js = this.auditData.jsStructure;
    if (!js) {
      return section + `Données JavaScript non disponibles.\n`;
    }

    section += `### Statistiques\n\n`;
    section += `- **Scripts externes:** ${js.externalScripts || 0}\n`;
    section += `- **Scripts inline:** ${js.inlineScripts || 0}\n`;
    section += `- **Scripts async:** ${js.asyncScripts || 0}\n`;
    section += `- **Scripts defer:** ${js.deferredScripts || 0}\n`;
    section += `- **Scripts module:** ${js.moduleScripts || 0}\n\n`;

    // Scripts bloquants
    if (js.blockingScripts && js.blockingScripts.length > 0) {
      section += `### ⚠️ Scripts Bloquants (${js.blockingScripts.length})\n\n`;
      section += `**ATTENTION:** Ces scripts bloquent le rendu de la page !\n\n`;
      js.blockingScripts.slice(0, 5).forEach(script => {
        section += `- \`${script.src}\` (position: ${script.position})\n`;
      });
      section += `\n`;
    }

    // Scripts non minifiés
    if (js.unminifiedScripts && js.unminifiedScripts.length > 0) {
      section += `### Scripts Non Minifiés (${js.unminifiedScripts.length})\n\n`;
      js.unminifiedScripts.slice(0, 5).forEach(script => {
        section += `- ${formatBytes(script.size)} - ${script.type} #${script.index}\n`;
        section += `  Raison: ${script.reason}\n`;
      });
      section += `\n`;
    }

    // Bibliothèques détectées
    if (js.libraries?.detected && js.libraries.detected.length > 0) {
      section += `### 📚 Bibliothèques JavaScript Détectées\n\n`;
      js.libraries.detected.forEach(lib => {
        const version = js.libraries.versions?.[lib];
        section += `- **${lib}** ${version ? `v${version}` : ''}\n`;
      });
      section += `\n`;
    }

    // Recommandations
    if (js.recommendations && js.recommendations.length > 0) {
      section += `### 💡 Recommandations JavaScript\n\n`;
      js.recommendations.forEach(rec => {
        const emoji = rec.severity === 'high' ? '🔴' : rec.severity === 'medium' ? '🟠' : '🟡';
        section += `${emoji} ${rec.message}\n\n`;
      });
    }

    return section;
  }

  /**
   * SECTION 12: Console (Erreurs, Warnings, Logs)
   */
  section12_ConsoleAnalysis() {
    let section = `## 🖥️ ANALYSE CONSOLE\n\n`;

    const { consoleErrors, consoleWarnings, consoleLogs } = this.auditData;

    section += `### Résumé\n\n`;
    section += `| Type | Nombre |\n`;
    section += `|------|--------|\n`;
    section += `| Erreurs | ${consoleErrors.length} |\n`;
    section += `| Avertissements | ${consoleWarnings.length} |\n`;
    section += `| Logs | ${consoleLogs.length} |\n\n`;

    // Erreurs
    if (consoleErrors.length > 0) {
      section += `### 🔴 Erreurs Console\n\n`;
      consoleErrors.slice(0, 10).forEach(error => {
        section += `- \`${error}\`\n`;
      });
      if (consoleErrors.length > 10) {
        section += `\n... et ${consoleErrors.length - 10} autres erreurs\n`;
      }
      section += `\n`;
    } else {
      section += `✅ Aucune erreur console détectée !\n\n`;
    }

    // Avertissements
    if (consoleWarnings.length > 0) {
      section += `### 🟠 Avertissements Console\n\n`;
      consoleWarnings.slice(0, 5).forEach(warning => {
        section += `- \`${warning}\`\n`;
      });
      if (consoleWarnings.length > 5) {
        section += `\n... et ${consoleWarnings.length - 5} autres avertissements\n`;
      }
      section += `\n`;
    }

    return section;
  }

  /**
   * SECTION 13: Opportunités Lighthouse
   */
  section13_LighthouseOpportunities() {
    let section = `## 🎯 OPPORTUNITÉS D'AMÉLIORATION (Lighthouse)\n\n`;

    const opportunities = this.auditData.lighthouse?.opportunities;
    if (!opportunities || opportunities.length === 0) {
      return section + `✅ Aucune opportunité d'amélioration majeure détectée !\n`;
    }

    section += `**Total:** ${opportunities.length} opportunités identifiées\n\n`;

    opportunities.slice(0, 10).forEach((opp, index) => {
      section += `### ${index + 1}. ${opp.title}\n\n`;
      section += `${opp.description}\n\n`;
      
      if (opp.savingsMs > 0) {
        section += `**Gain potentiel:** ${Math.round(opp.savingsMs)}ms`;
        if (opp.savingsBytes) {
          section += ` | ${formatBytes(opp.savingsBytes)}`;
        }
        section += `\n\n`;
      }
      
      if (opp.displayValue) {
        section += `*${opp.displayValue}*\n\n`;
      }
    });

    return section;
  }

  /**
   * SECTION 14: Diagnostics Lighthouse
   */
  section14_LighthouseDiagnostics() {
    let section = `## 🔍 DIAGNOSTICS (Lighthouse)\n\n`;

    const diagnostics = this.auditData.lighthouse?.diagnostics;
    if (!diagnostics || diagnostics.length === 0) {
      return section + `Données de diagnostic non disponibles.\n`;
    }

    diagnostics.forEach(diag => {
      section += `### ${diag.title}\n\n`;
      if (diag.description) {
        section += `${diag.description}\n\n`;
      }
      if (diag.displayValue) {
        section += `**Valeur:** ${diag.displayValue}\n\n`;
      }
    });

    return section;
  }

  /**
   * SECTION 15: Tous les Audits Lighthouse
   */
  section15_LighthouseAllAudits() {
    let section = `## 📋 TOUS LES AUDITS LIGHTHOUSE\n\n`;

    const allAudits = this.auditData.lighthouse?.allAudits;
    if (!allAudits) {
      return section + `Données d'audits non disponibles.\n`;
    }

    // Audits réussis
    if (allAudits.passed && allAudits.passed.length > 0) {
      section += `### ✅ Audits Réussis (${allAudits.passed.length})\n\n`;
      allAudits.passed.slice(0, 10).forEach(audit => {
        section += `- **${audit.title}** ${audit.displayValue ? `(${audit.displayValue})` : ''}\n`;
      });
      if (allAudits.passed.length > 10) {
        section += `\n... et ${allAudits.passed.length - 10} autres audits réussis\n`;
      }
      section += `\n`;
    }

    // Audits échoués
    if (allAudits.failed && allAudits.failed.length > 0) {
      section += `### ❌ Audits Échoués (${allAudits.failed.length})\n\n`;
      allAudits.failed.forEach(audit => {
        section += `#### ${audit.title}\n\n`;
        section += `${audit.description}\n\n`;
        if (audit.displayValue) {
          section += `**Valeur:** ${audit.displayValue}\n\n`;
        }
        if (audit.savings) {
          section += `**Économies possibles:** ${audit.savings.ms}ms`;
          if (audit.savings.bytes) {
            section += ` | ${formatBytes(audit.savings.bytes)}`;
          }
          section += `\n\n`;
        }
      });
    }

    // Audits non applicables
    if (allAudits.notApplicable && allAudits.notApplicable.length > 0) {
      section += `### ⚪ Audits Non Applicables (${allAudits.notApplicable.length})\n\n`;
      section += `Ces audits ne s'appliquent pas à cette page.\n\n`;
    }

    return section;
  }

  /**
   * SECTION 16: Recommandations Globales
   */
  section16_Recommendations() {
    let section = `## 💡 RECOMMANDATIONS GLOBALES ET PLAN D'ACTION\n\n`;

    const recommendations = this.generateGlobalRecommendations();
    
    section += `### 🔴 Priorité HAUTE (Action Immédiate)\n\n`;
    const high = recommendations.filter(r => r.priority === 'high');
    if (high.length > 0) {
      high.forEach((rec, i) => {
        section += `${i + 1}. **${rec.title}**\n`;
        section += `   - ${rec.description}\n`;
        section += `   - Impact: ${rec.impact}\n\n`;
      });
    } else {
      section += `✅ Aucun problème critique détecté\n\n`;
    }

    section += `### 🟠 Priorité MOYENNE (Planifier)\n\n`;
    const medium = recommendations.filter(r => r.priority === 'medium');
    if (medium.length > 0) {
      medium.forEach((rec, i) => {
        section += `${i + 1}. **${rec.title}**\n`;
        section += `   - ${rec.description}\n\n`;
      });
    } else {
      section += `✅ Aucune amélioration moyenne nécessaire\n\n`;
    }

    section += `### 🟡 Priorité BASSE (Optimisations)\n\n`;
    const low = recommendations.filter(r => r.priority === 'low');
    if (low.length > 0) {
      low.slice(0, 5).forEach((rec, i) => {
        section += `${i + 1}. ${rec.title}\n`;
      });
    }

    section += `\n---\n\n`;
    section += `**Rapport généré par Puppeteer Audit Agent v2.0 Expert**\n`;
    section += `*Pour toute question, consulter la documentation du projet.*\n`;

    return section;
  }

  /**
   * Identifie les problèmes critiques
   */
  identifyCriticalIssues() {
    const issues = [];
    const { metrics, consoleErrors, networkIssues, lighthouse } = this.auditData;

    // LCP critique
    if (metrics?.lcp && metrics.lcp > 4000) {
      issues.push(`🔴 LCP critique (${Math.round(metrics.lcp)}ms) - Utilisateurs abandonnent la page`);
    }

    // CLS critique
    if (metrics?.cls && metrics.cls > 0.25) {
      issues.push(`🔴 CLS critique (${metrics.cls.toFixed(3)}) - Expérience utilisateur très dégradée`);
    }

    // Erreurs JavaScript
    if (consoleErrors.length > 5) {
      issues.push(`🔴 ${consoleErrors.length} erreurs JavaScript détectées - Fonctionnalités cassées`);
    }

    // Erreurs 404
    if (networkIssues.errors404.length > 0) {
      issues.push(`🔴 ${networkIssues.errors404.length} ressources 404 - Contenu manquant`);
    }

    // Performance Lighthouse
    if (lighthouse?.scores?.performance && lighthouse.scores.performance.score < 50) {
      issues.push(`🔴 Score Performance Lighthouse très faible (${lighthouse.scores.performance.score}/100)`);
    }

    return issues;
  }

  /**
   * Génère des recommandations globales priorisées
   */
  generateGlobalRecommendations() {
    const recommendations = [];
    const { metrics, dom, css, js, coverage, lighthouse, performanceTimeline } = this.auditData;

    // LCP
    if (metrics?.lcp && metrics.lcp > 4000) {
      recommendations.push({
        priority: 'high',
        title: 'Réduire le LCP',
        description: 'Optimiser le chargement du plus grand élément de contenu visible',
        impact: 'Amélioration directe de l\'expérience utilisateur et du SEO'
      });
    }

    // CLS
    if (metrics?.cls && metrics.cls > 0.25) {
      recommendations.push({
        priority: 'high',
        title: 'Corriger le CLS',
        description: 'Ajouter des dimensions aux images, éviter les insertions DOM tardives',
        impact: 'Stabilité visuelle et meilleure expérience utilisateur'
      });
    }

    // Erreurs 404
    if (this.auditData.networkIssues.errors404.length > 0) {
      recommendations.push({
        priority: 'high',
        title: 'Corriger les erreurs 404',
        description: `${this.auditData.networkIssues.errors404.length} ressources manquantes`,
        impact: 'Fonctionnalité et référencement'
      });
    }

    // Long Tasks
    if (performanceTimeline?.longTasks && performanceTimeline.longTasks.length > 5) {
      recommendations.push({
        priority: 'medium',
        title: 'Réduire les Long Tasks',
        description: 'Diviser les tâches JavaScript longues, utiliser des Web Workers',
        impact: 'Meilleure réactivité de la page'
      });
    }

    // Coverage
    if (coverage?.js) {
      const unusedBytes = coverage.js.reduce((sum, f) => sum + f.unusedBytes, 0);
      if (unusedBytes > 500000) {
        recommendations.push({
          priority: 'medium',
          title: 'Réduire le JavaScript inutilisé',
          description: `${formatBytes(unusedBytes)} de JS inutilisé - implémenter le code splitting`,
          impact: 'Temps de chargement et parsing réduits'
        });
      }
    }

    // DOM
    if (dom?.totalNodes && dom.totalNodes > 1500) {
      recommendations.push({
        priority: 'medium',
        title: 'Simplifier le DOM',
        description: `${dom.totalNodes} nœuds détectés - réduire la complexité`,
        impact: 'Performances de rendu améliorées'
      });
    }

    // Accessibilité
    if (dom?.accessibility?.imagesWithoutAlt && dom.accessibility.imagesWithoutAlt > 0) {
      recommendations.push({
        priority: 'low',
        title: 'Améliorer l\'accessibilité',
        description: `Ajouter des attributs alt aux ${dom.accessibility.imagesWithoutAlt} images`,
        impact: 'Conformité WCAG et SEO'
      });
    }

    return recommendations;
  }
}
