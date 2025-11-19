import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import fs from 'fs/promises';
import path from 'path';

// Add stealth plugin to avoid basic bot detection
puppeteer.use(StealthPlugin());

const OUTPUT_FILE = path.join(process.cwd(), 'miners/data/startup_dump.json');

async function scrollPage(page: any, scrolls: number) {
  console.log(`[*] Scrolling page ${scrolls} times to load more products...`);
  for (let i = 0; i < scrolls; i++) {
    await page.evaluate(() => {
      window.scrollBy(0, window.innerHeight);
    });
    // Random delay between scrolls to act human
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
  }
}

async function mine() {
  console.log('[*] Starting Product Hunt Miner...');
  
  // Launch browser
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'] // Required for some CI/Cloud environments
  });

  try {
    const page = await browser.newPage();
    
    // Set a realistic viewport
    await page.setViewport({ width: 1280, height: 800 });

    console.log('[*] Navigating to Product Hunt Products...');
    await page.goto('https://www.producthunt.com/products', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    // Lazy load content
    await scrollPage(page, 5);

    console.log('[*] Extracting product data...');
    
    const products = await page.evaluate(() => {
      // Select product cards. Selectors are tricky on PH as they use dynamic classes often.
      // We look for semantic structures or common attributes.
      // This selector strategy assumes a list structure typically found on the /products page.
      // Note: Class names on PH change frequently. Using attribute selectors or relative path is safer.
      
      const items: any[] = [];
      
      // Try to find the main list items. 
      // Usually items are in a container. Let's try a broad selection and filter.
      // Or target the links that look like product pages.
      
      // Strategy: Look for anchors with href starting with /products/ that contain an image and text
      // This is a heuristic approach.
      
      const elements = document.querySelectorAll('a[href^="/products/"]');
      
      elements.forEach((el) => {
        // Filter out minimal links, we want the card container usually
        // But finding the parent container is safer.
        
        // Let's try to find the "h3" or similar that holds the title within the card
        // PH often puts product names in h3 or strong tags
        
        // Attempting to scrape from the visible list structure
        // Common structure: [Logo] [Name] [Tagline]
        
        // Let's traverse up to find a container
        const card = el.closest('div[class*="styles_item"]'); // Heuristic class name
        
        // Fallback: Iterate over the specific list structure usually present
        // Inspecting PH structure (mental model): 
        // List items usually have a flex layout.
        
        const nameEl = el.querySelector('h3, div[class*="title"]');
        if (nameEl && nameEl.textContent) {
             const name = nameEl.textContent;
             
             // Tagline usually next sibling or close
             const taglineEl = el.querySelector('p, div[class*="tagline"]');
             const tagline = taglineEl ? taglineEl.textContent : "";
             
             // Logo
             const img = el.querySelector('img');
             const logo = img ? img.src : "";
             
             // URL
             const url = (el as HTMLAnchorElement).href;
             
             items.push({
                 name,
                 tagline,
                 url,
                 logo
             });
        }
      });
      
      // Deduplicate based on name
      const unique = new Map();
      items.forEach(i => unique.set(i.name, i));
      return Array.from(unique.values());
    });

    console.log(`[+] Extracted ${products.length} products.`);

    // Save to JSON
    await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
    await fs.writeFile(OUTPUT_FILE, JSON.stringify(products, null, 2));
    console.log(`[+] Saved to ${OUTPUT_FILE}`);

  } catch (error) {
    console.error('[-] Error mining Product Hunt:', error);
  } finally {
    await browser.close();
  }
}

mine();

