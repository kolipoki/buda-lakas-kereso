import fs from 'fs/promises';
import path from 'path';

async function generateStaticSite() {
  console.log('🏗️  Generating static site for GitHub Pages...\n');
  
  const dataDir = path.join(process.cwd(), 'data');
  const docsDir = path.join(process.cwd(), 'docs'); // GitHub Pages uses /docs
  
  // Load analyzed data
  const analysisPath = path.join(dataDir, 'analysis.json');
  let listings;
  
  try {
    const data = await fs.readFile(analysisPath, 'utf-8');
    listings = JSON.parse(data);
    console.log(`📖 Loaded ${listings.length} analyzed listings\n`);
  } catch (error) {
    console.error('❌ Could not load analysis.json. Run analyzer first!');
    process.exit(1);
  }
  
  // Create docs directory
  await fs.mkdir(docsDir, { recursive: true });
  
  // Copy data files
  await fs.mkdir(path.join(docsDir, 'data'), { recursive: true });
  await fs.copyFile(analysisPath, path.join(docsDir, 'data', 'listings.json'));
  
  // Generate HTML
  const html = generateHTML(listings);
  await fs.writeFile(path.join(docsDir, 'index.html'), html);
  
  // Generate CSS
  const css = generateCSS();
  await fs.writeFile(path.join(docsDir, 'style.css'), css);
  
  console.log(`✨ Static site generated in /docs`);
  console.log(`📊 ${listings.length} listings ready for GitHub Pages\n`);
  
  return listings.length;
}

function generateHTML(listings) {
  const lastUpdate = new Date().toLocaleString('hu-HU', { 
    timeZone: 'Europe/Budapest' 
  });
  
  const listingsHTML = listings.map(listing => `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">
          <a href="${listing.url}" target="_blank" rel="noopener">
            ${listing.title}
          </a>
        </h2>
        <div class="card-price">${listing.price}</div>
      </div>
      
      <div class="card-details">
        <div class="detail-item">
          <span class="detail-label">📍 Helyszín:</span>
          <span>${listing.location || 'N/A'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">📏 Méret:</span>
          <span>${listing.size || 'N/A'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">🚪 Szobák:</span>
          <span>${listing.rooms || 'N/A'}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">🏢 Emelet:</span>
          <span>${listing.floor || 'N/A'}</span>
        </div>
      </div>
      
      <div class="card-analysis">
        <h3>🧠 AI Elemzés:</h3>
        <p>${listing.analysis || 'Elemzés folyamatban...'}</p>
      </div>
      
      <div class="card-footer">
        <a href="${listing.url}" target="_blank" rel="noopener" class="btn">
          Hirdetés megtekintése →
        </a>
      </div>
    </div>
  `).join('');
  
  return `<!DOCTYPE html>
<html lang="hu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Budai Lakások - AI Alapú Keresés</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <header class="header">
      <h1>🏡 Budai Lakás Kereső</h1>
      <p class="subtitle">AI-alapú elemzéssel | Automatikusan frissül</p>
      <div class="search-params">
        <strong>Keresési paraméterek:</strong>
        <ul>
          <li>60 m² felett, tégla, 3+ szoba</li>
          <li>Max 150M Ft, földszint felett</li>
          <li>1981 után épült, tulajdon</li>
          <li>Rózsadomb, Pasarét, Hűvösvölgy, stb.</li>
        </ul>
      </div>
      <div class="stats">
        <div class="stat-item">
          <strong>${listings.length}</strong>
          <span>találat</span>
        </div>
        <div class="stat-item">
          <strong>AI</strong>
          <span>elemzés</span>
        </div>
        <div class="stat-item">
          <strong>Frissítve:</strong>
          <span>${lastUpdate}</span>
        </div>
      </div>
    </header>
    
    <main class="listings">
      ${listingsHTML}
    </main>
    
    <footer class="footer">
      <p>🤖 Automatikusan generálva Google Gemini AI-val</p>
      <p>Az adatok az ingatlan.com oldalról származnak</p>
    </footer>
  </div>
</body>
</html>`;
}

function generateCSS() {
  return `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  background: white;
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  color: #2d3748;
}

.subtitle {
  color: #718096;
  font-size: 1.1rem;
  margin-bottom: 20px;
}

.search-params {
  background: #f7fafc;
  border-left: 4px solid #667eea;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.search-params strong {
  display: block;
  margin-bottom: 10px;
  color: #2d3748;
}

.search-params ul {
  list-style: none;
  padding-left: 0;
}

.search-params li {
  padding: 5px 0;
  color: #4a5568;
}

.search-params li:before {
  content: "✓ ";
  color: #667eea;
  font-weight: bold;
}

.stats {
  display: flex;
  gap: 30px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 25px;
  background: #f7fafc;
  border-radius: 8px;
}

.stat-item strong {
  font-size: 1.8rem;
  color: #667eea;
  display: block;
}

.stat-item span {
  font-size: 0.9rem;
  color: #718096;
  margin-top: 5px;
}

.listings {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
}

.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.card-header {
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.card-title {
  font-size: 1.1rem;
  margin-bottom: 10px;
  line-height: 1.4;
}

.card-title a {
  color: white;
  text-decoration: none;
}

.card-title a:hover {
  text-decoration: underline;
}

.card-price {
  font-size: 1.5rem;
  font-weight: bold;
}

.card-details {
  padding: 20px;
  background: #f7fafc;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #e2e8f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-weight: 600;
  color: #4a5568;
}

.card-analysis {
  padding: 20px;
  background: #fffaf0;
  border-left: 4px solid #ed8936;
}

.card-analysis h3 {
  font-size: 1rem;
  margin-bottom: 10px;
  color: #2d3748;
}

.card-analysis p {
  color: #4a5568;
  line-height: 1.6;
  font-size: 0.95rem;
}

.card-footer {
  padding: 20px;
  text-align: center;
}

.btn {
  display: inline-block;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 600;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.9;
}

.footer {
  text-align: center;
  color: white;
  padding: 30px;
  margin-top: 30px;
  opacity: 0.8;
}

.footer p {
  margin: 5px 0;
}

@media (max-width: 768px) {
  .header h1 {
    font-size: 1.8rem;
  }
  
  .listings {
    grid-template-columns: 1fr;
  }
  
  .stats {
    gap: 15px;
  }
}`;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateStaticSite()
    .then(count => {
      console.log(`✅ Static site generated! ${count} listings ready`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Generation failed:', error);
      process.exit(1);
    });
}

export { generateStaticSite };
