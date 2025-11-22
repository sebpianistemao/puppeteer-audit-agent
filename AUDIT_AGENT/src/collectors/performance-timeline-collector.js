/**
 * Performance Timeline Collector
 * Collecte les données de Performance Timeline API pour analyse approfondie
 */

export class PerformanceTimelineCollector {
  constructor(page) {
    this.page = page;
  }

  /**
   * Collecte toutes les entrées Performance Timeline
   */
  async collect() {
    const timeline = await this.page.evaluate(() => {
      const data = {
        resources: [],
        navigation: null,
        paints: [],
        longTasks: [],
        marks: [],
        measures: []
      };

      // 1. Resources (network waterfall)
      const resources = performance.getEntriesByType('resource');
      data.resources = resources.map(entry => ({
        name: entry.name,
        initiatorType: entry.initiatorType,
        startTime: Math.round(entry.startTime),
        duration: Math.round(entry.duration),
        transferSize: entry.transferSize || 0,
        encodedBodySize: entry.encodedBodySize || 0,
        decodedBodySize: entry.decodedBodySize || 0,
        // Phases détaillées
        redirectTime: entry.redirectEnd - entry.redirectStart || 0,
        dnsTime: entry.domainLookupEnd - entry.domainLookupStart || 0,
        tcpTime: entry.connectEnd - entry.connectStart || 0,
        tlsTime: entry.secureConnectionStart > 0 ? entry.connectEnd - entry.secureConnectionStart : 0,
        requestTime: entry.responseStart - entry.requestStart || 0,
        responseTime: entry.responseEnd - entry.responseStart || 0,
        // Classification
        protocol: entry.nextHopProtocol || 'unknown',
        cached: entry.transferSize === 0 && entry.decodedBodySize > 0
      }));

      // 2. Navigation timing
      const navigationEntries = performance.getEntriesByType('navigation');
      if (navigationEntries.length > 0) {
        const nav = navigationEntries[0];
        data.navigation = {
          type: nav.type,
          redirectCount: nav.redirectCount,
          // Phases principales
          unloadEventTime: nav.unloadEventEnd - nav.unloadEventStart,
          redirectTime: nav.redirectEnd - nav.redirectStart,
          appCacheTime: nav.domainLookupStart - nav.fetchStart,
          dnsTime: nav.domainLookupEnd - nav.domainLookupStart,
          tcpTime: nav.connectEnd - nav.connectStart,
          tlsTime: nav.secureConnectionStart > 0 ? nav.connectEnd - nav.secureConnectionStart : 0,
          requestTime: nav.responseStart - nav.requestStart,
          responseTime: nav.responseEnd - nav.responseStart,
          // DOM processing
          domInteractiveTime: nav.domInteractive - nav.responseEnd,
          domContentLoadedTime: nav.domContentLoadedEventEnd - nav.domContentLoadedEventStart,
          domCompleteTime: nav.domComplete - nav.domContentLoadedEventEnd,
          loadEventTime: nav.loadEventEnd - nav.loadEventStart,
          // Totaux
          totalTime: nav.loadEventEnd - nav.fetchStart,
          transferSize: nav.transferSize || 0,
          encodedBodySize: nav.encodedBodySize || 0,
          decodedBodySize: nav.decodedBodySize || 0
        };
      }

      // 3. Paint events
      const paints = performance.getEntriesByType('paint');
      data.paints = paints.map(entry => ({
        name: entry.name,
        startTime: Math.round(entry.startTime)
      }));

      // 4. Long Tasks (tâches bloquantes > 50ms)
      const longTasks = performance.getEntriesByType('longtask');
      data.longTasks = longTasks.map(entry => ({
        name: entry.name,
        startTime: Math.round(entry.startTime),
        duration: Math.round(entry.duration),
        attribution: entry.attribution ? entry.attribution.map(attr => ({
          name: attr.name,
          containerType: attr.containerType,
          containerName: attr.containerName
        })) : []
      }));

      // 5. Marks (repères personnalisés)
      const marks = performance.getEntriesByType('mark');
      data.marks = marks.map(entry => ({
        name: entry.name,
        startTime: Math.round(entry.startTime)
      }));

      // 6. Measures (mesures personnalisées)
      const measures = performance.getEntriesByType('measure');
      data.measures = measures.map(entry => ({
        name: entry.name,
        startTime: Math.round(entry.startTime),
        duration: Math.round(entry.duration)
      }));

      return data;
    });

    return timeline;
  }

  /**
   * Analyse les Long Tasks pour identifier les goulots d'étranglement
   */
  analyzeLongTasks(longTasks) {
    const analysis = {
      totalCount: longTasks.length,
      totalDuration: longTasks.reduce((sum, task) => sum + task.duration, 0),
      criticalTasks: longTasks.filter(task => task.duration > 100),
      tasksByAttribution: {}
    };

    // Grouper par attribution
    longTasks.forEach(task => {
      const attr = task.attribution?.[0]?.containerName || 'unknown';
      if (!analysis.tasksByAttribution[attr]) {
        analysis.tasksByAttribution[attr] = [];
      }
      analysis.tasksByAttribution[attr].push(task);
    });

    return analysis;
  }

  /**
   * Analyse les ressources pour identifier les goulots
   */
  analyzeResources(resources) {
    const analysis = {
      totalResources: resources.length,
      totalTransferSize: resources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
      byType: {},
      slowest: [],
      largest: [],
      uncached: resources.filter(r => !r.cached).length,
      http1: resources.filter(r => r.protocol.startsWith('http/1')).length,
      http2: resources.filter(r => r.protocol.startsWith('h2')).length,
      http3: resources.filter(r => r.protocol.startsWith('h3')).length
    };

    // Grouper par type
    resources.forEach(resource => {
      const type = resource.initiatorType || 'other';
      if (!analysis.byType[type]) {
        analysis.byType[type] = {
          count: 0,
          totalSize: 0,
          totalDuration: 0
        };
      }
      analysis.byType[type].count++;
      analysis.byType[type].totalSize += resource.transferSize || 0;
      analysis.byType[type].totalDuration += resource.duration || 0;
    });

    // Top 10 ressources les plus lentes
    analysis.slowest = [...resources]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10)
      .map(r => ({
        name: r.name,
        duration: r.duration,
        type: r.initiatorType
      }));

    // Top 10 ressources les plus lourdes
    analysis.largest = [...resources]
      .filter(r => r.transferSize > 0)
      .sort((a, b) => b.transferSize - a.transferSize)
      .slice(0, 10)
      .map(r => ({
        name: r.name,
        size: r.transferSize,
        type: r.initiatorType
      }));

    return analysis;
  }
}
