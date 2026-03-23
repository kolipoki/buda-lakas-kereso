import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

async function analyzeListingWithAI(listing) {
  const prompt = `Te egy budapesti ingatlanszakértő vagy. Elemezd ezt a budai lakás hirdetést:

Cím: ${listing.title}
Ár: ${listing.price}
Méret: ${listing.size}
Szobák: ${listing.rooms}
Emelet: ${listing.floor}
Helyszín: ${listing.location}

Kérlek adj egy rövid, 2-3 mondatos értékelést magyarul, amely tartalmazza:
1. Ár/érték arány (jó/átlagos/drága)
2. Miért lehet jó választás vagy mire figyeljünk
3. Rövid összegzés

Válaszolj csak magyarul, szakértői, de barátságos hangnemben.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const analysis = response.text();
    
    return {
      analysis: analysis.trim(),
      analyzedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error(`  ❌ AI analysis failed for ${listing.id}:`, error.message);
    return {
      analysis: 'Elemzés nem érhető el.',
      error: error.message,
      analyzedAt: new Date().toISOString()
    };
  }
}

async function analyzeListings() {
  console.log('🧠 Starting AI analysis with Google Gemini...\n');
  
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY not found in environment variables!');
    process.exit(1);
  }
  
  const dataDir = path.join(process.cwd(), 'data');
  const listingsPath = path.join(dataDir, 'listings.json');
  
  // Load scraped listings
  let listings;
  try {
    const data = await fs.readFile(listingsPath, 'utf-8');
    listings = JSON.parse(data);
    console.log(`📖 Loaded ${listings.length} listings\n`);
  } catch (error) {
    console.error('❌ Could not load listings.json. Run scraper first!');
    process.exit(1);
  }
  
  // Load existing analysis to avoid re-analyzing
  let existingAnalysis = {};
  const analysisPath = path.join(dataDir, 'analysis.json');
  try {
    const data = await fs.readFile(analysisPath, 'utf-8');
    const existing = JSON.parse(data);
    existing.forEach(item => {
      existingAnalysis[item.id] = item;
    });
    console.log(`📚 Loaded ${Object.keys(existingAnalysis).length} existing analyses\n`);
  } catch (error) {
    console.log('📝 No existing analysis found, analyzing all listings\n');
  }
  
  const analyzedListings = [];
  
  for (let i = 0; i < listings.length; i++) {
    const listing = listings[i];
    console.log(`[${i + 1}/${listings.length}] Analyzing: ${listing.title.substring(0, 50)}...`);
    
    // Skip if already analyzed
    if (existingAnalysis[listing.id]) {
      console.log(`  ♻️  Using cached analysis`);
      analyzedListings.push({
        ...listing,
        ...existingAnalysis[listing.id]
      });
      continue;
    }
    
    // Analyze with AI
    const aiResult = await analyzeListingWithAI(listing);
    
    const analyzed = {
      ...listing,
      ...aiResult
    };
    
    analyzedListings.push(analyzed);
    console.log(`  ✅ Analysis complete\n`);
    
    // Rate limiting: wait 1 second between API calls
    if (i < listings.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  // Save analyzed data
  await fs.writeFile(
    analysisPath,
    JSON.stringify(analyzedListings, null, 2)
  );
  
  console.log(`\n✨ Analysis complete! Saved to data/analysis.json`);
  console.log(`📊 Total analyzed: ${analyzedListings.length} listings\n`);
  
  return analyzedListings;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  analyzeListings()
    .then(results => {
      console.log(`✅ AI analysis complete! ${results.length} listings analyzed`);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Analysis failed:', error);
      process.exit(1);
    });
}

export { analyzeListings };
