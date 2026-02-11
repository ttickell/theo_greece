const { chromium } = require('playwright');

async function getSpecificFlights() {
  console.log('ATTEMPTING TO GET SPECIFIC FLIGHT OPTIONS...\n');
  
  const browser = await chromium.launch({ 
    headless: false,  // Run visible so we can see what's happening
    slowMo: 100 
  });
  
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    locale: 'en-US'
  });
  
  const page = await context.newPage();
  
  // Try Google Flights with direct URL
  const flightSearches = [
    {
      origin: 'MCO',
      name: 'Orlando',
      url: 'https://www.google.com/travel/flights?q=Flights%20to%20Athens%20from%20Orlando%20on%202026-04-29%20through%202026-05-30%20for%202%20passengers&curr=USD'
    },
    {
      origin: 'JAX', 
      name: 'Jacksonville',
      url: 'https://www.google.com/travel/flights?q=Flights%20to%20Athens%20from%20Jacksonville%20on%202026-04-29%20through%202026-05-30%20for%202%20passengers&curr=USD'
    }
  ];
  
  for (const search of flightSearches) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`SEARCHING: ${search.name} (${search.origin}) → Athens (ATH)`);
    console.log(`${'='.repeat(60)}\n`);
    
    try {
      await page.goto(search.url, { waitUntil: 'networkidle', timeout: 45000 });
      
      // Wait for results to load
      console.log('Waiting for flight results to load...');
      await page.waitForTimeout(10000);
      
      // Take screenshot
      await page.screenshot({ 
        path: `${search.origin}_to_ATH_flights.png`,
        fullPage: true 
      });
      console.log(`Screenshot saved: ${search.origin}_to_ATH_flights.png`);
      
      // Try to extract flight cards/information
      const content = await page.content();
      
      // Look for price patterns
      const pricePattern = /\$[\d,]+/g;
      const prices = content.match(pricePattern);
      
      if (prices) {
        // Filter realistic flight prices ($500-$3000)
        const flightPrices = prices
          .map(p => p.replace(/[$,]/g, ''))
          .map(p => parseInt(p))
          .filter(p => p >= 500 && p <= 3000)
          .sort((a, b) => a - b);
        
        if (flightPrices.length > 0) {
          console.log('\n💰 PRICES FOUND:');
          flightPrices.slice(0, 10).forEach(price => {
            console.log(`   $${price} per person`);
          });
          
          if (flightPrices.length > 0) {
            console.log(`\n📊 Price Range: $${flightPrices[0]} - $${flightPrices[Math.min(5, flightPrices.length - 1)]}`);
          }
        }
      }
      
      // Try to find airline names
      const airlines = content.match(/(Delta|United|American|Lufthansa|Air France|KLM|Turkish Airlines|Aegean|Emirates|Qatar|British Airways)/gi);
      if (airlines) {
        const uniqueAirlines = [...new Set(airlines)];
        console.log('\n✈️  AIRLINES FOUND:');
        uniqueAirlines.forEach(airline => console.log(`   ${airline}`));
      }
      
      // Try to extract any visible flight times or durations
      const durationPattern = /(\d{1,2}h\s*\d{0,2}m|\d{1,2}\s*hr\s*\d{0,2}\s*min)/gi;
      const durations = content.match(durationPattern);
      if (durations) {
        console.log('\n⏱️  FLIGHT DURATIONS:');
        [...new Set(durations)].slice(0, 5).forEach(dur => console.log(`   ${dur}`));
      }
      
      // Save HTML for manual inspection
      const fs = require('fs');
      fs.writeFileSync(`${search.origin}_flights.html`, content);
      console.log(`\nFull HTML saved to: ${search.origin}_flights.html`);
      
    } catch (error) {
      console.error(`Error for ${search.name}:`, error.message);
    }
    
    console.log('\nWaiting before next search...');
    await page.waitForTimeout(3000);
  }
  
  await browser.close();
  
  console.log('\n\n' + '='.repeat(60));
  console.log('EXTRACTION COMPLETE');
  console.log('='.repeat(60));
  console.log('\nCheck the screenshots and HTML files for detailed results.');
  console.log('The browser automation has captured what\'s available.');
}

getSpecificFlights().catch(console.error);
