/**
 * Network Waterfall Utilities
 * Génère un waterfall réseau textuel pour visualiser le chargement des ressources
 */

import { formatBytes, formatTime } from '../utils.js';

export class NetworkWaterfallGenerator {
  constructor() {
    this.maxWidth = 80; // Largeur maximale du waterfall en caractères
  }

  /**
   * Génère un waterfall textuel à partir des ressources
   */
  generate(resources, options = {}) {
    const {
      maxResources = 50,
      minDuration = 10,
      groupByType = true
    } = options;

    // Filtrer et trier les ressources
    const filteredResources = resources
      .filter(r => r.duration >= minDuration)
      .sort((a, b) => a.startTime - b.startTime)
      .slice(0, maxResources);

    if (filteredResources.length === 0) {
      return '⚠️ Aucune ressource à afficher';
    }

    // Calculer les temps min/max pour la mise à l'échelle
    const minTime = Math.min(...filteredResources.map(r => r.startTime));
    const maxTime = Math.max(...filteredResources.map(r => r.startTime + r.duration));
    const totalDuration = maxTime - minTime;

    let output = [];

    // En-tête
    output.push('═══════════════════════════════════════════════════════════════════════════════');
    output.push('                           WATERFALL RÉSEAU');
    output.push('═══════════════════════════════════════════════════════════════════════════════');
    output.push('');
    output.push(`Total: ${filteredResources.length} ressources | Durée: ${Math.round(totalDuration)}ms`);
    output.push('');

    // Échelle temporelle
    const scale = this.generateTimeScale(totalDuration);
    output.push(scale);
    output.push('─'.repeat(this.maxWidth));
    output.push('');

    // Grouper par type si demandé
    if (groupByType) {
      const grouped = this.groupResourcesByType(filteredResources);
      
      for (const [type, typeResources] of Object.entries(grouped)) {
        if (typeResources.length === 0) continue;
        
        output.push(`╔═══ ${type.toUpperCase()} (${typeResources.length}) ═══`);
        output.push('');
        
        typeResources.forEach(resource => {
          const lines = this.formatResourceLine(resource, minTime, totalDuration);
          output.push(...lines);
        });
        
        output.push('');
      }
    } else {
      // Affichage séquentiel
      filteredResources.forEach((resource, index) => {
        const lines = this.formatResourceLine(resource, minTime, totalDuration);
        output.push(...lines);
        
        if ((index + 1) % 10 === 0 && index < filteredResources.length - 1) {
          output.push('─'.repeat(this.maxWidth));
        }
      });
    }

    // Légende
    output.push('');
    output.push('─'.repeat(this.maxWidth));
    output.push('LÉGENDE:');
    output.push('  █ = Téléchargement    ▓ = DNS    ▒ = Connexion    ░ = Attente');
    output.push('  ⚡ = Caché    🔴 = Lent (>1s)    🟠 = Moyen (>500ms)    🟢 = Rapide (<500ms)');
    output.push('═══════════════════════════════════════════════════════════════════════════════');

    return output.join('\n');
  }

  /**
   * Génère l'échelle temporelle
   */
  generateTimeScale(totalDuration) {
    const scaleWidth = this.maxWidth - 20; // Espace pour le label
    const intervals = 5;
    const step = totalDuration / intervals;
    
    let scale = '    0ms ';
    for (let i = 1; i <= intervals; i++) {
      const time = Math.round(step * i);
      const spacing = Math.floor(scaleWidth / intervals);
      scale += ' '.repeat(spacing - time.toString().length - 2);
      scale += `${time}ms`;
    }
    
    return scale;
  }

  /**
   * Formate une ligne de ressource avec son waterfall
   */
  formatResourceLine(resource, minTime, totalDuration) {
    const lines = [];
    
    // Nom de la ressource (tronqué)
    const name = this.truncateUrl(resource.name, 60);
    
    // Indicateur de performance
    let indicator = '🟢';
    if (resource.duration > 1000) indicator = '🔴';
    else if (resource.duration > 500) indicator = '🟠';
    
    // Indicateur de cache
    const cached = resource.cached ? ' ⚡' : '';
    
    // Taille
    const size = resource.transferSize > 0 ? formatBytes(resource.transferSize) : 'cache';
    
    // Ligne d'info
    lines.push(`${indicator} ${name}${cached}`);
    lines.push(`   ${size.padEnd(10)} | ${Math.round(resource.duration)}ms | ${resource.protocol || 'http/1.1'}`);
    
    // Génération du waterfall visuel
    const waterfall = this.generateWaterfallBar(resource, minTime, totalDuration);
    lines.push(`   ${waterfall}`);
    lines.push('');
    
    return lines;
  }

  /**
   * Génère la barre de waterfall pour une ressource
   */
  generateWaterfallBar(resource, minTime, totalDuration) {
    const barWidth = this.maxWidth - 5;
    
    // Calculer les positions
    const startPosition = Math.round(((resource.startTime - minTime) / totalDuration) * barWidth);
    const duration = Math.round((resource.duration / totalDuration) * barWidth);
    
    // Construire la barre
    let bar = ' '.repeat(startPosition);
    
    // Phases de chargement
    const phases = this.calculatePhases(resource, duration);
    
    // DNS (si applicable)
    if (phases.dns > 0) {
      bar += '▓'.repeat(Math.max(1, phases.dns));
    }
    
    // TCP/TLS (si applicable)
    if (phases.tcp > 0) {
      bar += '▒'.repeat(Math.max(1, phases.tcp));
    }
    
    // Attente
    if (phases.wait > 0) {
      bar += '░'.repeat(Math.max(1, phases.wait));
    }
    
    // Téléchargement
    if (phases.download > 0) {
      bar += '█'.repeat(Math.max(1, phases.download));
    }
    
    // Compléter avec des espaces
    const remaining = barWidth - bar.length;
    if (remaining > 0) {
      bar += ' '.repeat(remaining);
    }
    
    return bar.substring(0, barWidth);
  }

  /**
   * Calcule les phases de chargement pour le waterfall
   */
  calculatePhases(resource, totalWidth) {
    const phases = {
      dns: 0,
      tcp: 0,
      wait: 0,
      download: 0
    };
    
    const totalTime = resource.duration || 1;
    
    // Calculer les proportions
    const dnsPercent = (resource.dnsTime || 0) / totalTime;
    const tcpPercent = ((resource.tcpTime || 0) + (resource.tlsTime || 0)) / totalTime;
    const waitPercent = (resource.requestTime || 0) / totalTime;
    const downloadPercent = (resource.responseTime || 0) / totalTime;
    
    // Allouer la largeur
    phases.dns = Math.round(dnsPercent * totalWidth);
    phases.tcp = Math.round(tcpPercent * totalWidth);
    phases.wait = Math.round(waitPercent * totalWidth);
    phases.download = Math.round(downloadPercent * totalWidth);
    
    // Ajuster si la somme ne correspond pas exactement
    const sum = phases.dns + phases.tcp + phases.wait + phases.download;
    if (sum < totalWidth) {
      phases.download += totalWidth - sum;
    } else if (sum > totalWidth) {
      phases.download = Math.max(0, phases.download - (sum - totalWidth));
    }
    
    return phases;
  }

  /**
   * Tronque une URL pour l'affichage
   */
  truncateUrl(url, maxLength) {
    if (url.length <= maxLength) return url;
    
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname + urlObj.search;
      
      if (path.length > maxLength - 3) {
        return '...' + path.substring(path.length - (maxLength - 3));
      }
      
      return urlObj.hostname + path;
    } catch {
      // Si ce n'est pas une URL valide
      return '...' + url.substring(url.length - (maxLength - 3));
    }
  }

  /**
   * Groupe les ressources par type
   */
  groupResourcesByType(resources) {
    const groups = {
      document: [],
      stylesheet: [],
      script: [],
      image: [],
      font: [],
      xhr: [],
      fetch: [],
      other: []
    };
    
    resources.forEach(resource => {
      const type = resource.initiatorType || 'other';
      if (groups[type]) {
        groups[type].push(resource);
      } else {
        groups.other.push(resource);
      }
    });
    
    return groups;
  }

  /**
   * Génère un résumé des statistiques réseau
   */
  generateNetworkSummary(resources) {
    const summary = {
      totalResources: resources.length,
      totalSize: 0,
      totalTransferSize: 0,
      totalDuration: 0,
      byType: {},
      byProtocol: {},
      cached: 0,
      slowRequests: 0
    };
    
    resources.forEach(resource => {
      summary.totalSize += resource.decodedBodySize || 0;
      summary.totalTransferSize += resource.transferSize || 0;
      summary.totalDuration = Math.max(summary.totalDuration, resource.startTime + resource.duration);
      
      // Par type
      const type = resource.initiatorType || 'other';
      if (!summary.byType[type]) {
        summary.byType[type] = { count: 0, size: 0 };
      }
      summary.byType[type].count++;
      summary.byType[type].size += resource.transferSize || 0;
      
      // Par protocole
      const protocol = resource.protocol || 'unknown';
      if (!summary.byProtocol[protocol]) {
        summary.byProtocol[protocol] = 0;
      }
      summary.byProtocol[protocol]++;
      
      // Statistiques
      if (resource.cached) summary.cached++;
      if (resource.duration > 1000) summary.slowRequests++;
    });
    
    return summary;
  }

  /**
   * Génère un rapport textuel du résumé réseau
   */
  formatNetworkSummary(summary) {
    const lines = [];
    
    lines.push('╔═══════════════════════════════════════════════════════════╗');
    lines.push('║                   RÉSUMÉ RÉSEAU                           ║');
    lines.push('╚═══════════════════════════════════════════════════════════╝');
    lines.push('');
    lines.push(`📊 Ressources totales: ${summary.totalResources}`);
    lines.push(`💾 Taille totale: ${formatBytes(summary.totalSize)}`);
    lines.push(`📦 Taille transférée: ${formatBytes(summary.totalTransferSize)}`);
    lines.push(`⏱️  Durée totale: ${Math.round(summary.totalDuration)}ms`);
    lines.push(`⚡ Ressources en cache: ${summary.cached} (${Math.round(summary.cached / summary.totalResources * 100)}%)`);
    lines.push(`🐌 Requêtes lentes (>1s): ${summary.slowRequests}`);
    lines.push('');
    lines.push('Par type:');
    Object.entries(summary.byType)
      .sort((a, b) => b[1].size - a[1].size)
      .forEach(([type, data]) => {
        lines.push(`  ${type.padEnd(15)}: ${data.count.toString().padStart(3)} fichiers | ${formatBytes(data.size)}`);
      });
    lines.push('');
    lines.push('Par protocole:');
    Object.entries(summary.byProtocol)
      .sort((a, b) => b[1] - a[1])
      .forEach(([protocol, count]) => {
        lines.push(`  ${protocol.padEnd(15)}: ${count.toString().padStart(3)} requêtes`);
      });
    
    return lines.join('\n');
  }
}
