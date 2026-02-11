const { chromium } = require('playwright');

async function scrapeFlights() {
  console.log('Starting flight search...\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  
  const page = await context.newPage();
  
  try {
    // Search Jacksonville to Athens
    console.log('Searching Jacksonville (JAX) to Athens (ATH)...');
    await page.goto('https://www.google.com/travel/flights', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Wait for page to load
    await page.waitForTimeout(3000);
    
    // Try to find and fill in origin
    try {
      const originInput = await page.locator('input[placeholder*="Where from"]').first();
      await originInput.click();
      await originInput.fill('Jacksonville');
      await page.waitForTimeout(1000);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
    } catch (e) {
      console.log('Could not fill origin:', e.message);
    }
    
    // Try to find and fill in destination
    try {
      const destInput = await page.locator('input[placeholder*="Where to"]').first();
      await destInput.click();
      await destInput.fill('Athens');
      await page.waitForTimeout(1000);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
    } catch (e) {
      console.log('Could not fill destination:', e.message);
    }
    
    // Take screenshot
    await page.screenshot({ path: 'flight_search_jax.png', fullPage: true });
    
    // Wait for results to load
    await page.waitForTimeout(5000);
    
    // Try to extract prices
    const pageContent = await page.content();
    
    // Look for price indicators
    const priceMatches = pageContent.match(/\$[\d,]+/g);
    if (priceMatches) {
      console.log('\nPrices found on page:');
      const uniquePrices = [...new Set(priceMatches)].sort();
      uniquePrices.forEach(price => console.log(price));
    }
    
    // Try to get airline names
    const airlineMatches = pageContent.match(/(Delta|United|American|Lufthansa|Air France|KLM|Turkish|Aegean|Emirates)/gi);
    if (airlineMatches) {
      console.log('\nAirlines found:');
      const uniqueAirlines = [...new Set(airlineMatches)];
      uniqueAirlines.forEach(airline => console.log(airline));
    }
    
    console.log('\nScreenshot saved as flight_search_jax.png');
    
  } catch (error) {
    console.error('Error during scraping:', error.message);
    await page.screenshot({ path: 'error_screenshot.png' });
  } finally {
    await browser.close();
  }
}

// Also try Kayak
async function scrapeKayak() {
  console.log('\n\nSearching Kayak...\n');
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  
  const page = await context.newPage();
  
  try {
    const url = 'https://www.kayak.com/flights/JAX-ATH/2026-04-29/2026-05-30/2adults';
    console.log('Loading:', url);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    
    await page.waitForTimeout(8000);
    
    await page.screenshot({ path: 'kayak_results.png', fullPage: true });
    
    const content = await page.content();
    
    // Look for prices
    const priceMatches = content.match(/\$[\d,]+/g);
    if (priceMatches) {
      console.log('\nPrices found on Kayak:');
      const uniquePrices = [...new Set(priceMatches)].slice(0, 10);
      uniquePrices.forEach(price => console.log(price));
    }
    
    console.log('\nKayak screenshot saved as kayak_results.png');
    
  } catch (error) {
    console.error('Error scraping Kayak:', error.message);
  } finally {
    await browser.close();
  }
}

async function main() {
  await scrapeFlights();
  await scrapeKayak();
  console.log('\n\nCheck the screenshots for visual results!');
}

main();
