# Puppeteer Audit Agent - Expert Mode v2.0

<div align="center">
  <img src="AUDIT_AGENT/assets/logo.svg" alt="RDI Connect Logo" width="200"/>
  
  <h3>Agent d'audit de performance web professionnel</h3>
  
  <p>Combine <strong>Puppeteer</strong> et <strong>Lighthouse</strong> pour générer des rapports d'audit exhaustifs de niveau DevTools Chrome.</p>

  <p>
    <a href="https://rdiconnect.tech/">
      <img src="https://img.shields.io/badge/🌐%20RDI%20Connect-Visit-blue?style=for-the-badge" alt="RDI Connect" />
    </a>
    <a href="https://ko-fi.com/sebastienmao">
      <img src="https://img.shields.io/badge/☕%20Support-Ko--fi-7B4CC2?style=for-the-badge&logo=kofi&logoColor=white" alt="Support on Ko-fi" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/version-2.0.0-green?style=flat-square" alt="Version 2.0.0" />
    <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" />
    <img src="https://img.shields.io/badge/node-%3E%3D16-brightgreen?style=flat-square" alt="Node >= 16" />
    <img src="https://img.shields.io/badge/puppeteer-21.6+-orange?style=flat-square" alt="Puppeteer 21.6+" />
    <img src="https://img.shields.io/badge/lighthouse-11.4+-yellow?style=flat-square" alt="Lighthouse 11.4+" />
  </p>
</div>

---

## 🎯 Aperçu

**Puppeteer Audit Agent** est un outil en ligne de commande qui analyse en profondeur n'importe quel site web et génère un **rapport Markdown professionnel de 16 sections** avec :

- 📊 Core Web Vitals (LCP, FID, CLS, FCP, SI, TTI, TBT)
- 🔍 Lighthouse complet (Performance, SEO, Accessibilité, Best Practices)
- 📈 Coverage CSS/JS (détection du code mort)
- 🏗️ Analyses structurelles DOM/CSS/JS avec scores /100
- 🌊 Network Waterfall ASCII
- ⚡ Long Tasks detection (>50ms)
- 🎯 Recommandations priorisées (haute/moyenne/basse)

---

## ✨ Caractéristiques Principales

- 🔄 **Reproductibilité 100%** : Mode incognito + nettoyage automatique
- 📋 **16 sections de rapport** : Du résumé exécutif aux recommandations techniques
- 🎯 **Extraction exhaustive** : TOUS les audits Lighthouse (passed/failed/notApplicable)
- 💯 **Isolation totale** : Pas de cache, cookies, localStorage entre 2 audits
- 📊 **Métriques avancées** : Performance Timeline API, Resource Timing, Navigation Timing
- 🎨 **Format pro** : Rapports Markdown exportables en PDF, livrables clients

---

## 🚀 Démarrage Rapide

### Installation

```bash
# 1. Cloner le repository
git clone https://github.com/sebpianistemao/puppeteer-audit-agent.git
cd puppeteer-audit-agent/AUDIT_AGENT

# 2. Installer les dépendances
npm install

# 3. Lancer un audit
npm start
```

### Utilisation

```bash
# Mode interactif
npm start

# Ou directement
node audit-expert.js

# Future fonctionnalité : URL en argument
node audit-expert.js --url="https://example.com"
```

### Exemple de résultat

```
╔════════════════════════════════════════════════════════════════╗
║                    ✅ AUDIT TERMINÉ                           ║
╚════════════════════════════════════════════════════════════════╝

📊 Rapport: audit-expert-2025-11-22T10-18-12.md
📸 Screenshot: screenshot-1763806667538.png

🎯 Statistiques clés:
   - Erreurs console: 1
   - Nœuds DOM: 996
   - Long Tasks: 0
   - Coverage CSS: 42.89%
   - Coverage JS: 51.82%

📈 Scores Lighthouse:
   - Performance: 55/100
   - Accessibility: 94/100
   - Best Practices: 96/100
   - SEO: 100/100

⏱️  Durée totale : 45.23 secondes
```

---

## 📚 Documentation

- 📖 **[Guide d'Installation](DOCUMENTATION/installation.md)** - Installation Node.js, dépendances, dépannage
- 🎯 **[Objectifs du Système](DOCUMENTATION/objectif.md)** - Vision, philosophie, cas d'usage
- 🚀 **[Guide d'Utilisation](DOCUMENTATION/utilisation.md)** - Workflow complet, interprétation des résultats, FAQ
- 📋 **[Vue d'Ensemble](DOCUMENTATION/readme.md)** - Présentation générale, architecture, métriques

---

## 🏗️ Architecture

```
PUPPETER_AUDIT/
├── AUDIT_AGENT/              # Projet principal
│   ├── audit-expert.js       # Script principal (15 phases)
│   ├── package.json
│   ├── assets/               # Logo, assets
│   └── src/
│       ├── config.js         # Configuration centralisée
│       ├── utils.js          # Utilitaires (formatage, etc.)
│       ├── collectors/       # 6 collecteurs de données
│       │   ├── performance-timeline-collector.js
│       │   ├── coverage-collector.js
│       │   ├── dom-analyzer.js
│       │   ├── css-analyzer.js
│       │   ├── js-analyzer.js
│       │   └── lighthouse-collector.js
│       ├── generators/       # Générateur de rapport
│       │   └── expert-report-generator.js
│       └── utils/            # Utilitaires avancés
│           └── waterfall.js  # Network waterfall ASCII
│
├── AUDIT_RESULTAT/           # Résultats générés (ignorés par Git)
│   ├── rapports/             # Rapports Markdown
│   ├── screenshots/          # Captures d'écran
│   └── temp/                 # Fichiers temporaires (lighthouse.json)
│
└── DOCUMENTATION/            # Documentation complète
    ├── readme.md
    ├── installation.md
    ├── objectif.md
    └── utilisation.md
```

---

## 🔧 Technologies

- **[Node.js](https://nodejs.org/)** 16+ - Runtime JavaScript
- **[Puppeteer](https://pptr.dev/)** 21.6+ - Contrôle Chrome headless
- **[Lighthouse](https://github.com/GoogleChrome/lighthouse)** 11.4+ - Audits Google
- **[Inquirer](https://github.com/SBoudrias/Inquirer.js)** 9.2+ - Interface CLI
- **[fs-extra](https://github.com/jprichardson/node-fs-extra)** 11.2+ - Gestion fichiers

---

## 📊 Rapport à 16 Sections

1. **Résumé Exécutif** - Vue d'ensemble, scores globaux
2. **Core Web Vitals** - LCP, FID, CLS, FCP, SI, TTI, TBT
3. **Scores Lighthouse** - Performance, SEO, Accessibilité, Best Practices
4. **Métriques Avancées** - Navigation Timing (DNS, TCP, TLS, TTFB)
5. **Analyse Réseau** - 23+ métriques par ressource
6. **Waterfall Textuel** - Visualisation ASCII du chargement
7. **Long Tasks** - Blocages JavaScript >50ms
8. **Coverage CSS** - Code CSS inutilisé par fichier
9. **Coverage JS** - Code JS inutilisé par fichier
10. **Structure DOM** - 15+ métriques + accessibilité
11. **Structure CSS** - Complexité, animations, @font-face
12. **Structure JavaScript** - Bibliothèques, scripts bloquants
13. **Console & Erreurs** - Warnings, errors, 404
14. **Tous les Audits Lighthouse** - Extraction exhaustive
15. **Opportunités & Diagnostics** - Suggestions chiffrées
16. **Recommandations Priorisées** - Plan d'action haute/moyenne/basse

---

## 💼 Cas d'Usage

### ✅ Audit Pré-Production
- Validation qualité avant livraison client
- Détection problèmes critiques
- Garantie Performance >80/100

### 🔍 Diagnostic Performance
- Identification goulots d'étranglement
- Analyse images non optimisées
- Détection code mort (CSS/JS)

### 🤖 Intégration CI/CD
- Audits automatiques sur pull requests
- Alertes si Performance <80/100
- Historique des audits versionnés

### 📊 Benchmark Concurrentiel
- Comparaison sites concurrents
- Identification opportunités
- Arguments commerciaux chiffrés

---

## 🌟 Points Forts

### Reproductibilité 100%
- Mode incognito systématique
- Nettoyage pré-audit complet
- Isolation totale (cookies, cache, localStorage)

### Profondeur d'Analyse
- 6 sources d'analyse complémentaires
- Extraction exhaustive Lighthouse
- Scores de qualité DOM/CSS/JS sur /100

### Actionnabilité
- Recommandations priorisées (haute/moyenne/basse)
- Plan d'action concret
- Économies chiffrées (ms gagnés, KB supprimés)

---

## 🤝 Contribution

Les contributions sont les bienvenues ! 

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📝 Licence

Ce projet est sous licence **MIT** - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## ⚠️ Disclaimer

Ce projet est fourni "tel quel", sans aucune garantie.  
Vous êtes seuls responsables de l'usage que vous en faites, des audits que vous lancez et de leurs conséquences éventuelles.  
Aucune responsabilité, directe ou indirecte, ne pourra être engagée concernant les performances, résultats ou dommages liés à l'utilisation de cet outil.

---

## 🙏 Support

**Développé par [RDI Connect](https://rdiconnect.tech/)**

Si cet outil vous a été utile, offrez-moi un café ! ☕

<p align="center">
  <a href="https://ko-fi.com/sebastienmao">
    <img src="https://img.shields.io/badge/☕%20Support%20-%237B4CC2?style=for-the-badge&logo=kofi&logoColor=white" />
  </a>
</p>

---

## 📧 Contact

- **Site web** : [https://rdiconnect.tech/](https://rdiconnect.tech/)
- **Email** : info@rdiconnect.tech
- **GitHub** : [@sebpianistemao](https://github.com/sebpianistemao)

---

<div align="center">
  <p><strong>Made with ❤️ by <a href="https://rdiconnect.tech/">RDI Connect</a></strong></p>
  <p><i>Audits de performance web professionnels</i></p>
</div>
