import { chromium } from 'playwright';
import fs from 'fs/promises';
import path from 'path';

const SEARCH_URL = 'https://ingatlan.com/lista/elado+lakas+60-m2-felett+foldszint-emelet-felett+nem-berleti-jog+tegla-epitesu-lakas+3-szoba-felett+150-mFt-ig+epitve-1981-2000-kozott+epitve-2001-2010-kozott+epitve-2011-utan+palvolgy-latohegy+harshegy+huvosvolgy+kurucles+lipotmezo+orszagut+pasaret+rezmal+rozsadomb+szemlohegy+szepilona+szepvolgy+torokvesz+ujlak-ii+verhalom+vizivaros-ii+zoldmal+xii-ker';

async function scrapePage(page, pageNum) {
  console.log(`📄 Scraping page ${pageNum}...`);
  
  const url = pageNum === 1 ? SEARCH_URL : `${SEARCH_URL}?page=${pageNum}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  
  // Wait for listings to load
  await page.waitForSelector('.listing', { timeout: 10000 }).catch(() => null);
  
  const listings = await page.evaluate(() => {
    const items = document.querySelectorAll('.listing');
    const results = [];
    
    items.forEach(item => {
      try {
        const titleEl = item.querySelector('.listing__title a');
        const priceEl = item.querySelector('.listing__price');
        const detailsEl = item.querySelectorAll('.listing__data span');
        const locationEl = item.querySelector('.listing__address');
        
        if (!titleEl || !priceEl) return;
        
        const title = titleEl.textContent.trim();
        const url = titleEl.href;
        const price = priceEl.textContent.trim();
        const location = locationEl?.textContent.trim() || '';
        
        // Extract details
        let size = '';
        let rooms = '';
        let floor = '';
        
        detailsEl.forEach(span => {
          const text = span.textContent.trim();
          if (text.includes('m²')) size = text;
          if (text.includes('szoba')) rooms = text;
          if (text.includes('emelet')) floor = text;
        });
        
        results.push({
          id: url.split('/').pop(),
          title,
          url,
          price,
          location,
          size,
          rooms,
          floor,
          scrapedAt: new Date().toISOString()
        });
      } catch (e) {
        console.error('Error parsing listing:', e);
      }
    });
    
    return results;
  });
  
  console.log(`  ✅ Found ${listings.length} listings on page ${pageNum}`);
  return listings;
}

async function scrapeListings() {
  console.log('🚀 Starting scraper...\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  // Set user agent to avoid blocking
  await page.setExtraHTTPHeaders({
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  });
  
  let allListings = [];
  let hasNextPage = true;
  let currentPage = 1;
  const maxPages = 5; // Limit to first 5 pages
  
  while (hasNextPage && currentPage <= maxPages) {
    try {
      const pageListings = await scrapePage(page, currentPage);
      
      if (pageListings.length === 0) {
        hasNextPage = false;
        break;
      }
      
      allListings = [...allListings, ...pageListings];
      
      // Check if there's a next page
      const hasNext = await page.evaluate(() => {
        return !!document.querySelector('.pagination__next:not(.pagination__next--disabled)');
      });
      
      if (!hasNext) {
        hasNextPage = false;
      } else {
        currentPage++;
        // Random delay to be respectful
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
      }
    } catch (error) {
      console.error(`Error on page ${currentPage}:`, error.message);
      hasNextPage = false;
    }
  }
  
  await browser.close();
  
  console.log(`\n✨ Total listings scraped: ${allListings.length}`);
  
  // Save to data directory
  const dataDir = path.join(process.cwd(), 'data');
  await fs.mkdir(dataDir, { recursive: true });
  
  await fs.writeFile(
    path.join(dataDir, 'listings.json'),
    JSON.stringify(allListings, null, 2)
  );
  
  console.log('💾 Saved to data/listings.json\n');
  
  return allListings;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  scrapeListings()
    .then(listings => {
      console.log(`✅ Scraping complete! Found ${listings.length} listings`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Scraping failed:', error);
      process.exit(1);
    });
}

export { scrapeListings };
