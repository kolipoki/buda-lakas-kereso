# 🏡 Budai Lakás Kereső - AI Alapú Ingatlan Scraper

Automatikus lakáskereső Buda kiválasztott részein, Google Gemini AI-alapú elemzéssel. A projekt GitHub Actions-t használ automatikus scraping-re és GitHub Pages-re deploy-ol.

## ✨ Funkciók

- 🕷️ **Automatikus scraping** az ingatlan.com-ról naponta
- 🧠 **AI-alapú elemzés** minden ingatlanra (Google Gemini)
- 📊 **Szép, reszponzív UI** GitHub Pages-en
- 🔄 **Automatikus frissítés** naponta reggel 8-kor
- 💰 **Teljesen ingyenes** (GitHub Actions + Gemini API)

## 🎯 Keresési Paraméterek

Az alábbi budai lakásokat keresi:

- **Méret:** 60 m² felett
- **Ár:** Maximum 150M Ft
- **Szobák:** 3+ szoba
- **Típus:** Tégla épület
- **Emelet:** Földszint felett
- **Építési év:** 1981 után
- **Területek:** Rózsadomb, Pasarét, Hűvösvölgy, Pálvölgy, Törökvész, stb.

## 🚀 Setup Útmutató

### 1. Fork & Clone

```bash
# Forkold ezt a repót a saját GitHub fiókodba, majd:
git clone https://github.com/YOUR_USERNAME/buda-lakas-kereso.git
cd buda-lakas-kereso
```

### 2. Gemini API Key Megszerzése

1. Menj a [Google AI Studio](https://aistudio.google.com/app/apikey)-ba
2. Jelentkezz be Google fiókkal
3. Kattints a **"Create API Key"** gombra
4. Másold ki a kulcsot
5. **Ingyenes!** Napi 1500 kérés ingyen (bőven elég)

### 3. GitHub Secrets Beállítása

1. Menj a GitHub repo Settings-be
2. **Settings** → **Secrets and variables** → **Actions**
3. Kattints **"New repository secret"**
4. Name: `GEMINI_API_KEY`
5. Value: A kimásolt Gemini API kulcs
6. Mentsd el

### 4. GitHub Pages Engedélyezése

1. **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **gh-pages** / **/ (root)**
4. Mentsd el

### 5. Első Futtatás

Két opció:

**A) Manuális indítás:**
1. Menj az **Actions** tabra
2. Válaszd ki a **"Scrape and Deploy"** workflow-t
3. Kattints **"Run workflow"** → **"Run workflow"**

**B) Várj a következő automatikus futásra:**
- Alapértelmezetten minden nap reggel 8-kor fut (Budapest idő)

### 6. Oldal Megtekintése

Pár perc múlva az oldal elérhető lesz:
```
https://YOUR_USERNAME.github.io/buda-lakas-kereso/
```

## 🔧 Helyi Fejlesztés

### Telepítés

```bash
npm install
npx playwright install chromium
```

### Environment változók

```bash
cp .env.example .env
# Szerkeszd a .env fájlt és add meg a GEMINI_API_KEY-t
```

### Futtatás

```bash
# Scraping futtatása
npm run scrape

# AI elemzés
npm run analyze

# Statikus site generálása
npm run build

# Teljes pipeline
npm run deploy
```

A generált HTML a `/docs` mappában lesz.

## 📁 Projekt Struktúra

```
buda-lakas-kereso/
├── .github/
│   └── workflows/
│       └── scrape-and-deploy.yml  # GitHub Actions workflow
├── data/                           # Scraped adatok (gitignore-olva)
│   ├── listings.json              # Nyers hirdetések
│   └── analysis.json              # AI elemzett adatok
├── docs/                          # Generált statikus site (gitignore-olva)
│   ├── index.html
│   ├── style.css
│   └── data/
│       └── listings.json
├── scraper.js                     # Ingatlan.com scraper
├── analyzer.js                    # Gemini AI elemző
├── generate-static.js             # Statikus HTML generátor
├── package.json
├── .env.example
└── README.md
```

## ⚙️ Testreszabás

### Keresési URL Módosítása

Szerkeszd a `scraper.js` fájlban a `SEARCH_URL` konstanst:

```javascript
const SEARCH_URL = 'https://ingatlan.com/lista/...';
```

### Futási Időpont Módosítása

Szerkeszd a `.github/workflows/scrape-and-deploy.yml` fájlt:

```yaml
schedule:
  - cron: '0 6 * * *'  # 8 AM Budapest = 6 AM UTC
```

[Cron expression generator](https://crontab.guru/)

### AI Prompt Testreszabása

Szerkeszd az `analyzer.js` fájlban az `analyzeListingWithAI` függvényt.

## 💡 Tippek

### Költségek
- **GitHub Actions:** Havi 2000 perc ingyenes (bőven elég)
- **Gemini API:** Napi 1500 kérés ingyenes
- **Egy futás:** ~5-10 perc (20-50 ingatlan esetén)
- **Havi költség:** 0 Ft

### Hibakeresés

GitHub Actions logok megtekintése:
1. **Actions** tab
2. Kattints a futásra
3. Kattints a job-ra
4. Nézd meg a logokat

### Cache-elés

Az analyzer csak új hirdetéseket elemez AI-val, a régiek cache-elve vannak (`data/analysis.json`).

## 🤝 Közreműködés

Pull request-ek üdvözöltek! 

## 📝 License

MIT License

## ⚠️ Jogi Nyilatkozat

Ez a tool csak oktatási és személyes használatra készült. 
Az adatok az ingatlan.com-ról származnak, használd felelősséggel!
- Tartsd be a robots.txt-et
- Ne terheld túl a szervert (rate limiting)
- Csak publikus adatok

## 📞 Support

Ha kérdésed van:
- Nyiss egy Issue-t
- Nézd meg a GitHub Actions logokat
- Ellenőrizd a Gemini API key-t

---

**Készítve ❤️-vel és AI-val Budapest számára**
