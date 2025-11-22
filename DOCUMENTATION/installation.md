# 📦 Installation

Guide complet d'installation du **Puppeteer Audit Agent - Expert Mode v2.0**

Développé par [RDI Connect](https://rdiconnect.tech/)

> ℹ️ **Note** : Ce guide couvre l'installation complète du Puppeteer Audit Agent - Expert Mode v2.0  
> Il est adapté à Windows, macOS et Linux.

---

## 📋 Prérequis Système

### Système d'exploitation
- ✅ **Windows** 10/11 (testé)
- ✅ **macOS** 10.14+ (compatible)
- ✅ **Linux** Ubuntu 18.04+, Debian 10+ (compatible)

### Hardware Recommandé
- **RAM** : 4 GB minimum, 8 GB recommandé
- **CPU** : Dual-core minimum
- **Espace disque** : 500 MB (Node.js + dépendances + Chrome)
- **Connexion internet** : Requise pour les audits

---

## 🔧 Étape 1 : Installation de Node.js

### Windows

#### Option A : Installateur Officiel (Recommandé)

1. **Télécharger Node.js**
   - Aller sur [https://nodejs.org/](https://nodejs.org/)
   - Télécharger la version **LTS** (Long Term Support) - actuellement 20.x ou 22.x
   - Choisir **Windows Installer (.msi)** 64-bit

2. **Installer Node.js**
   - Lancer le fichier `.msi` téléchargé
   - Suivre l'assistant d'installation
   - ✅ Cocher **"Automatically install the necessary tools"**
   - Cliquer sur **Install**

3. **Vérifier l'installation**
   ```powershell
   # Ouvrir PowerShell ou CMD
   node --version
   # Devrait afficher : v20.x.x ou v22.x.x
   
   npm --version
   # Devrait afficher : 9.x.x ou 10.x.x
   ```

#### Option B : Chocolatey (Pour utilisateurs avancés)

```powershell
# Installer Chocolatey d'abord (si pas déjà fait)
# https://chocolatey.org/install

# Installer Node.js via Chocolatey
choco install nodejs-lts -y

# Vérifier
node --version
npm --version
```

---

### macOS

#### Option A : Installateur Officiel

1. **Télécharger Node.js**
   - Aller sur [https://nodejs.org/](https://nodejs.org/)
   - Télécharger la version **LTS** (macOS Installer .pkg)

2. **Installer Node.js**
   - Lancer le fichier `.pkg`
   - Suivre l'assistant d'installation

3. **Vérifier l'installation**
   ```bash
   node --version
   npm --version
   ```

#### Option B : Homebrew (Recommandé pour développeurs)

```bash
# Installer Homebrew d'abord (si pas déjà fait)
# https://brew.sh/

# Installer Node.js
brew install node@20

# Vérifier
node --version
npm --version
```

---

### Linux (Ubuntu/Debian)

#### Option A : Repository NodeSource (Recommandé)

```bash
# Télécharger et installer le script de setup NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Installer Node.js
sudo apt-get install -y nodejs

# Vérifier
node --version
npm --version
```

#### Option B : APT (Version par défaut, souvent obsolète)

```bash
sudo apt update
sudo apt install nodejs npm -y

# Vérifier la version (attention : peut être < 16)
node --version
```

**⚠️ Note** : Si la version est < 16, utiliser l'Option A (NodeSource)

---

## 📥 Étape 2 : Télécharger le Projet

### Option A : Téléchargement ZIP (Simple)

1. Si vous avez reçu le projet en ZIP :
   ```powershell
   # Windows PowerShell
   cd C:\Users\VotreNom\Documents
   Expand-Archive -Path puppeteer-audit.zip -DestinationPath .
   cd PUPPETER_AUDIT\AUDIT_AGENT
   ```

   ```bash
   # macOS/Linux
   cd ~/Documents
   unzip puppeteer-audit.zip
   cd PUPPETER_AUDIT/AUDIT_AGENT
   ```

### Option B : Git Clone (Développeurs)

```bash
# Cloner le repository (si disponible)
git clone https://github.com/rdiconnect/puppeteer-audit.git
cd puppeteer-audit/AUDIT_AGENT
```

---

## 📦 Étape 3 : Installation des Dépendances

### Structure du Projet

```
PUPPETER_AUDIT/
├── AUDIT_AGENT/              # ← Dossier principal
│   ├── audit-expert.js
│   ├── package.json          # ← Dépendances définies ici
│   ├── package-lock.json
│   └── src/
├── AUDIT_RESULTAT/           # ← Résultats générés
└── DOCUMENTATION/            # ← Documentation
```

### Installation des Packages NPM

```powershell
# 1. Se placer dans le dossier AUDIT_AGENT
cd AUDIT_AGENT

# 2. Installer toutes les dépendances
npm install

# ⏱️ Durée : 2-5 minutes (télécharge ~200 MB)
# Télécharge automatiquement :
# - puppeteer (+ Chrome headless)
# - lighthouse
# - inquirer
# - fs-extra
# - et toutes leurs dépendances
```

### Vérification de l'Installation

```powershell
# Vérifier que les dépendances sont installées
npm list --depth=0

# Devrait afficher :
# puppeteer-audit@2.0.0 C:\...\AUDIT_AGENT
# ├── fs-extra@11.2.0
# ├── inquirer@9.2.12
# ├── lighthouse@11.4.0
# └── puppeteer@21.6.1
```

---

## 🔍 Étape 4 : Vérification de Chrome

Puppeteer télécharge automatiquement une version de Chrome lors de `npm install`.

### Vérifier que Chrome est bien installé

```powershell
# Windows
dir node_modules\puppeteer\.local-chromium\

# macOS/Linux
ls node_modules/puppeteer/.local-chromium/
```

Vous devriez voir un dossier avec un numéro de version (ex: `win64-1108766`).

### En cas de problème

Si Chrome n'a pas été téléchargé :

```powershell
# Forcer le téléchargement de Chrome
npx puppeteer browsers install chrome
```

---

## ✅ Étape 5 : Test de l'Installation

### Test Rapide

```powershell
# Lancer l'audit en mode interactif
npm start

# Ou directement :
node audit-expert.js
```

**Résultat attendu :**
```
🚀 Puppeteer Audit Agent - Expert Mode v2.0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

? Entrez l'URL du site à auditer : _
```

### Test Complet

```powershell
# 1. Lancer l'audit
npm start

# 2. Entrer une URL de test
https://example.com

# 3. Attendre la fin (~2-5 minutes)

# 4. Vérifier les résultats
cd ..\AUDIT_RESULTAT\rapports
dir

# Devrait contenir :
# audit-expert-2025-11-22T10-18-12.md
```

---

## 🛠️ Dépannage

### Problème 1 : `node : The term 'node' is not recognized`

**Cause** : Node.js n'est pas dans le PATH système.

**Solution Windows** :
1. Redémarrer PowerShell/CMD
2. Si le problème persiste :
   - Panneau de configuration → Système → Variables d'environnement
   - Vérifier que `C:\Program Files\nodejs\` est dans le PATH
   - Ajouter si absent
   - Redémarrer l'ordinateur

**Solution macOS/Linux** :
```bash
# Ajouter au ~/.bashrc ou ~/.zshrc
export PATH="/usr/local/bin:$PATH"

# Recharger
source ~/.bashrc
```

---

### Problème 2 : `npm install` échoue

**Erreur 1 : Permissions (Linux/macOS)**
```bash
# Ne PAS utiliser sudo npm install

# Corriger les permissions :
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

**Erreur 2 : Cache corrompu**
```powershell
# Nettoyer le cache NPM
npm cache clean --force

# Supprimer node_modules
rm -rf node_modules
rm package-lock.json

# Réinstaller
npm install
```

**Erreur 3 : Proxy d'entreprise**
```powershell
# Configurer le proxy NPM
npm config set proxy http://proxy.company.com:8080
npm config set https-proxy http://proxy.company.com:8080
```

---

### Problème 3 : Chrome ne se lance pas (Linux)

**Dépendances manquantes** :
```bash
# Ubuntu/Debian
sudo apt-get install -y \
  ca-certificates \
  fonts-liberation \
  libappindicator3-1 \
  libasound2 \
  libatk-bridge2.0-0 \
  libatk1.0-0 \
  libc6 \
  libcairo2 \
  libcups2 \
  libdbus-1-3 \
  libexpat1 \
  libfontconfig1 \
  libgbm1 \
  libgcc1 \
  libglib2.0-0 \
  libgtk-3-0 \
  libnspr4 \
  libnss3 \
  libpango-1.0-0 \
  libpangocairo-1.0-0 \
  libstdc++6 \
  libx11-6 \
  libx11-xcb1 \
  libxcb1 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxi6 \
  libxrandr2 \
  libxrender1 \
  libxss1 \
  libxtst6 \
  lsb-release \
  wget \
  xdg-utils
```

---

### Problème 4 : Erreur "Cannot find module"

**Cause** : Dépendance manquante ou mal installée.

**Solution** :
```powershell
# Réinstaller la dépendance spécifique
npm install puppeteer lighthouse inquirer fs-extra --save

# Ou tout réinstaller
rm -rf node_modules
npm install
```

---

### Problème 5 : Erreur de mémoire (JavaScript heap out of memory)

**Solution** :
```powershell
# Augmenter la limite de mémoire Node.js
$env:NODE_OPTIONS="--max-old-space-size=4096"

# Puis relancer
npm start
```

---

## 🎓 Prochaines Étapes

Installation terminée ! 🎉

Consultez maintenant :
- **[Utilisation](utilisation.md)** - Guide complet d'utilisation
- **[Objectif](objectif.md)** - Comprendre la vision du système
- **[readme.md](readme.md)** - Vue d'ensemble du projet

---

## 📞 Support

Si vous rencontrez des problèmes non résolus :

**RDI Connect**
- Site web : [https://rdiconnect.tech/](https://rdiconnect.tech/)
- Email : info@rdiconnect.tech
- GitHub Issues : (si repository public)

---

**Développé avec ❤️ par [RDI Connect](https://rdiconnect.tech/)**

---

➡️ **Retour au [README principal](readme.md)**

