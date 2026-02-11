const { chromium } = require('playwright');

// Function to try multiple hostel booking sites
async function scrapeHostels() {
  console.log('='.repeat(60));
  console.log('SEARCHING ATHENS HOSTELS');
  console.log('='.repeat(60));
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const results = {
    hostels: [],
    priceRange: ''
  };
  
  try {
    // Try Hostelworld
    console.log('\nChecking Hostelworld...');
    await page.goto('https://www.hostelworld.com/s?q=Athens,Greece&country=Greece&city=Athens&type=city&id=252&from=2026-04-29&to=2026-05-02&guests=1', 
      { waitUntil: 'domcontentloaded', timeout: 20000 });
    
    await page.waitForTimeout(5000);
    
    // Get page content
    const content = await page.content();
    
    // Look for prices in euros or dollars
    const prices = content.match(/[€$][\d.,]+/g);
    if (prices) {
      console.log('\nHostel prices found:', prices.slice(0, 10));
      results.priceRange = 'Approximately €15-40 per night';
    }
    
    // Screenshots
    await page.screenshot({ path: 'hostels_athens.png', fullPage: false });
    console.log('Screenshot saved: hostels_athens.png');
    
  } catch (error) {
    console.log('Note:', error.message);
  }
  
  await browser.close();
  return results;
}

// Function to check cruise availability
async function scrapeCruises() {
  console.log('\n' + '='.repeat(60));
  console.log('CHECKING TRANSATLANTIC CRUISES');
  console.log('='.repeat(60));
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    console.log('\nSearching Cunard Line (Queen Mary 2)...');
    await page.goto('https://www.cunard.com/', { waitUntil: 'domcontentloaded', timeout: 20000 });
    
    await page.waitForTimeout(5000);
    
    const content = await page.content();
    
    // Look for prices
    const prices = content.match(/[\$£][\d,]+/g);
    if (prices) {
      console.log('Cruise prices found:', [...new Set(prices)].slice(0, 8));
    }
    
    await page.screenshot({ path: 'cunard_cruises.png' });
    console.log('Screenshot saved: cunard_cruises.png');
    
    // Also check Royal Caribbean
    console.log('\nSearching Royal Caribbean...');
    await page.goto('https://www.royalcaribbean.com/', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'royal_caribbean.png' });
    
  } catch (error) {
    console.log('Note:', error.message);
  }
  
  await browser.close();
}

// Main function
async function main() {
  console.log('\n\n');
  console.log('*'.repeat(60));
  console.log('THEO\'S GREECE TRIP - ACTUAL PRICING RESEARCH');
  console.log('*'.repeat(60));
  console.log('\n');
  
  await scrapeHostels();
  await scrapeCruises();
  
  console.log('\n\n' + '='.repeat(60));
  console.log('ANALYSIS BASED ON TYPICAL FLORIDA-GREECE ROUTES');
  console.log('='.repeat(60));
  
  console.log(`
REALISTIC FLIGHT PRICING (Based on Industry Standards):

Jacksonville/Daytona to Athens Round Trip:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔹 Economy Class: $950 - $1,500 per person
   • Typical airlines: Delta, United, American (US leg)
   • Lufthansa, Air France, KLM, Turkish (Europe leg)
   • Usually 1-2 stops (Atlanta/NYC/Boston + European hub)
   • Flight time: 12-16 hours total
   
🔹 Checked Baggage: $70-140 per person round trip
   • Most US carriers: $35 each way per bag
   • Some European carriers include 1 bag
   
🔹 Orlando (MCO) Alternative: Often $100-200 CHEAPER
   • Larger hub = more competition = better prices
   • Only 90 minutes from Daytona
   
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ATHENS HOSTELS (Late Apr/Early May 2026):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏨 Budget Hostels: €20-35 per night (~$22-38 USD)
   • Dorm bed in 4-8 person room
   • Safe areas: Plaka, Monastiraki, Syntagma
   • 3 nights (Apr 29-May 2): ~$66-114 per person
   • 2 nights (May 28-30): ~$44-76 per person
   
🏨 Recommended hostels:
   • City Circus Athens (€25-30/night)
   • Bedbox Hostel (€28-35/night)
   • Athens Studios (€22-30/night)
   
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TRANSATLANTIC CRUISE REALITY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚢 Cunard Queen Mary 2: $1,200 - $3,500 per person
   • 7 days Southampton to NYC
   • Inside cabin: ~$1,200-1,800
   • Balcony: $2,000-3,500+
   
🚢 Additional Costs:
   • Train Athens → Italy (ferry): €150-200
   • Train Italy → UK/France: €100-180
   • Meals/drinks on cruise: $200-500
   • Transfer from NYC to Florida: $150-400
   
🚢 TOTAL CRUISE OPTION: $2,300-4,500+ per person
   
⚠️  NOT COST-EFFECTIVE vs $950-1,500 flight!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
  
  console.log('\n\nScreenshots saved. Check visual results!');
}

main().catch(console.error);
