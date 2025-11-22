<div align="center">
  <img src="../AUDIT_AGENT/assets/logo.svg" alt="RDI Connect Logo" width="200"/>
  
  # Puppeteer Audit Agent - Expert Mode
  
  **Développé par [RDI Connect](https://rdiconnect.tech/)**
  
  Agent d'audit de performance web professionnel combinant **Puppeteer** et **Lighthouse** pour générer des rapports d'audit exhaustifs de niveau DevTools Chrome.
</div>

---

## 📚 Sommaire

- [📋 Vue d'ensemble](#-vue-densemble)
- [📦 Version](#-version)
- [🎯 Cas d'usage](#-cas-dusage)
- [📚 Documentation](#-documentation)
- [⚡ Démarrage Rapide](#-démarrage-rapide)
- [📊 Exemple de Résultat](#-exemple-de-résultat)
- [🏗️ Architecture](#️-architecture)
- [🔧 Technologies Utilisées](#-technologies-utilisées)
- [📈 Métriques Collectées](#-métriques-collectées)
- [🌟 Points Forts](#-points-forts)
- [🤝 Support](#-support)
- [📝 Licence](#-licence)
- [🚀 Évolutions Futures](#-évolutions-futures)

---

## 📋 Vue d'ensemble

Puppeteer Audit Agent v2.0 est un outil en ligne de commande qui analyse en profondeur n'importe quel site web et génère un rapport Markdown complet avec 16 sections détaillées.

### ✨ Caractéristiques Principales

- 🔍 **Audit Complet** : Combine Puppeteer + Lighthouse pour une analyse à 360°
- 📊 **16 Sections Détaillées** : Du résumé exécutif aux recommandations priorisées
- 🎯 **Performance Timeline** : Analyse complète des ressources réseau (DNS, TCP, TLS, etc.)
- 📈 **Coverage CSS/JS** : Détection du code inutilisé avec économies calculées
- 🏗️ **Analyses Structurelles** : DOM, CSS, JavaScript avec scores de qualité /100
- 🌊 **Waterfall Textuel** : Visualisation ASCII du chargement des ressources
- 💯 **Isolation Totale** : Mode incognito + nettoyage automatique (reproductibilité 100%)
- ⚡ **Long Tasks Detection** : Identification des blocages JavaScript >50ms
- ♿ **Accessibilité** : Détection automatique des problèmes WCAG
- 🎨 **Recommandations Priorisées** : Plan d'action haute/moyenne/basse priorité

---

## 📦 Version

**Version actuelle : 2.0.0 - Expert Mode**

Cette version remplace et améliore considérablement les versions précédentes (v1.0 et v1.1) en ajoutant :
- Performance Timeline API complète
- Coverage CSS/JS détaillée
- Analyses structurelles DOM/CSS/JS
- Network Waterfall textuel
- Extraction Lighthouse exhaustive
- Rapport expert 16 sections

---

## 🎯 Cas d'Usage

### Pour les Développeurs Web
- Audit avant mise en production
- Diagnostic de problèmes de performance
- Identification du code mort (dead code)
- Optimisation des Core Web Vitals

### Pour les Agences Web
- Audits clients professionnels
- Rapports détaillés livrables
- Benchmarking de sites concurrents
- Suivi qualité projets

### Pour les DevOps
- Intégration CI/CD possible
- Monitoring qualité
- Alertes performance
- Historique d'audits

---

## 📚 Documentation

- **[Installation](installation.md)** - Guide complet d'installation (Node.js, dépendances, etc.)
- **[Objectif](objectif.md)** - Objectifs et vision du système
- **[Utilisation](utilisation.md)** - Workflow complet et génération de rapports
- **[projet.md](projet.md)** - Spécifications techniques initiales
- **[descriptif.md](descriptif.md)** - Documentation technique v1.1
- **[evolution.md](evolution.md)** - Évolutions v1.1
- **[evolution2.md](evolution2.md)** - Évolutions v2.0 Expert

---

## ⚡ Démarrage Rapide

```bash
# 1. Installation
cd AUDIT_AGENT
npm install

# 2. Lancement
npm start

# 3. Entrer l'URL à auditer
# Exemple: https://rdiconnect.tech/

# 4. Attendre la fin de l'audit (15 phases)

# 5. Consulter le rapport dans AUDIT_RESULTAT/rapports/
```

---

## 📊 Exemple de Résultat

```
╔════════════════════════════════════════════════════════════════╗
║                    ✅ AUDIT TERMINÉ                           ║
╚════════════════════════════════════════════════════════════════╝

📊 Rapport: audit-expert-2025-11-22T10-18-12.md
📸 Screenshot: screenshot-1763806667538.png

🎯 Statistiques clés:
   - Erreurs console: 1
   - Erreurs 404: 0
   - Nœuds DOM: 996
   - Long Tasks: 0
   - Coverage CSS: 42.89%
   - Coverage JS: 51.82%

📈 Scores Lighthouse:
   - Performance: 55/100
   - Accessibility: 94/100
   - Best Practices: 96/100
   - SEO: 100/100
```

---

## 🏗️ Architecture

```
PUPPETER_AUDIT/
├── AUDIT_AGENT/              # Projet principal
│   ├── audit-expert.js       # Script principal
│   ├── package.json
│   └── src/
│       ├── config.js         # Configuration
│       ├── utils.js          # Utilitaires
│       ├── collectors/       # 6 collecteurs de données
│       ├── generators/       # Générateur de rapport
│       └── utils/            # Utilitaires avancés
│
├── AUDIT_RESULTAT/           # Résultats générés
│   ├── rapports/             # Rapports Markdown
│   ├── screenshots/          # Captures d'écran
│   └── temp/                 # Fichiers temporaires
│
└── DOCUMENTATION/            # Documentation complète
```

---

## 🔧 Technologies Utilisées

- **Node.js** 16+ - Runtime JavaScript
- **Puppeteer** 21.6+ - Contrôle Chrome headless
- **Lighthouse** 11.4+ - Audits de performance Google
- **Inquirer** 9.2+ - Interface CLI interactive
- **fs-extra** 11.2+ - Gestion avancée des fichiers

---

## 📈 Métriques Collectées

### Core Web Vitals
- **LCP** (Largest Contentful Paint)
- **FID** (First Input Delay)
- **CLS** (Cumulative Layout Shift)
- **FCP** (First Contentful Paint)
- **SI** (Speed Index)
- **TTI** (Time to Interactive)
- **TBT** (Total Blocking Time)

### Performance Timeline
- Ressources réseau (23+ métriques par ressource)
- Navigation Timing (10+ phases)
- Paint Events
- Long Tasks (>50ms)
- Performance Marks/Measures

### Analyses Structurelles
- **DOM** : 15+ métriques (nœuds, profondeur, accessibilité)
- **CSS** : Règles, sélecteurs, complexité, animations
- **JS** : Scripts, bibliothèques, blocage, minification

### Couverture de Code
- CSS utilisé/inutilisé par fichier
- JS utilisé/inutilisé par fichier
- Économies possibles (KB)

---

## 🌟 Points Forts

### Reproductibilité 100%
- Mode incognito systématique
- Nettoyage pré-audit complet
- Isolation totale (cookies, cache, localStorage)

### Profondeur d'Analyse
- 16 sections de rapport vs 10 pour les outils standards
- Extraction exhaustive de Lighthouse (TOUS les audits)
- Scores de qualité DOM/CSS/JS sur 100

### Actionnable
- Recommandations priorisées (haute/moyenne/basse)
- Plan d'action concret
- Économies chiffrées (ms, KB)

### Format Pro
- Rapports Markdown professionnels
- Screenshots haute résolution
- JSON brut Lighthouse disponible

---

## 🤝 Support

**Développé par RDI Connect**
- Site web : [https://rdiconnect.tech/](https://rdiconnect.tech/)
- Email : info@rdiconnect.tech

### ☕ Soutenir le Projet

<p align="center">
  <a href="https://ko-fi.com/sebastienmao">
    <img src="https://img.shields.io/badge/☕%20Support%20-%237B4CC2?style=for-the-badge&logo=kofi&logoColor=white" />
  </a>
</p>

Si cet outil vous a été utile, offrez-moi un café ! Votre soutien m'aide à maintenir et améliorer l'outil. 🙏

---

## 📝 Licence

MIT License - Libre d'utilisation

---

## ⚠️ Disclaimer

Ce projet est fourni "tel quel", sans aucune garantie.  
Vous êtes seuls responsables de l'usage que vous en faites, des audits que vous lancez et de leurs conséquences éventuelles.  
Aucune responsabilité, directe ou indirecte, ne pourra être engagée concernant les performances, résultats ou dommages liés à l'utilisation de cet outil.

---

## 🚀 Évolutions Futures Possibles

- Export JSON des données brutes
- Comparaison entre 2 audits
- Dashboard web interactif
- Intégration CI/CD
- API REST
- Notifications (Slack, Email)
- CPU Profiling avancé
- Memory Heap Analysis

---

**Made with ❤️ by [RDI Connect](https://rdiconnect.tech/)**
