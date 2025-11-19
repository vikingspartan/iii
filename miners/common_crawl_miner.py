import os
import time
import csv
import requests
import cdx_toolkit
from concurrent.futures import ThreadPoolExecutor, as_completed
from bs4 import BeautifulSoup

# CONFIGURATION
OUTPUT_FILE = 'miners/data/found_companies.csv'
MAX_WORKERS = 5
SEARCH_PATTERN = '*.com/*'
TIMEOUT = 15

# E-Commerce Signatures to detect
SIGNATURES = {
    'Shopify': '<meta name="generator" content="Shopify">',
    'WooCommerce': 'wp-content/plugins/woocommerce',
    'Stripe': 'stripe.com/v3/'
}

def init_csv():
    """Initialize the CSV file with headers if it doesn't exist."""
    if not os.path.exists(OUTPUT_FILE):
        with open(OUTPUT_FILE, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(['domain', 'title', 'description', 'tech_stack'])
        print(f"[*] Created {OUTPUT_FILE}")

def check_url(capture):
    """
    Fetch the archived URL and check for e-commerce signatures.
    """
    url = capture['url']
    # We prefer to use the live web for current status if possible, 
    # but Common Crawl mining usually implies checking the archive content 
    # or checking the live site based on the index found.
    # The prompt asks to "Fetch HTML", implying we fetch the content.
    # CDX Toolkit can retrieve content, or we can use requests on the live URL.
    # Given "Mine the Common Crawl Index... to find... websites", usually we check live to see if they are *still* active,
    # but strict mining often checks the WARC.
    # For a "Found Companies" list, checking the live URL is often more valuable for an active directory.
    # However, accessing the Archive content ensures we see what the index saw.
    # Let's try fetching the LIVE URL first to ensure they are currently active companies.
    # If that fails, we skip (as we want valid companies).
    
    try:
        # Random sleep to be polite if hitting live sites
        # time.sleep(0.5) 
        
        response = requests.get(url, timeout=TIMEOUT, headers={
            'User-Agent': 'Mozilla/5.0 (compatible; III-Bot/1.0; +http://iii.org)'
        })
        
        if response.status_code != 200:
            return None
            
        html_content = response.text
        detected_tech = []
        
        # Check Signatures
        for tech, sig in SIGNATURES.items():
            if sig in html_content:
                detected_tech.append(tech)
                
        if not detected_tech:
            return None
            
        # Parse Metadata
        soup = BeautifulSoup(html_content, 'html.parser')
        title = soup.title.string.strip() if soup.title else "No Title"
        
        description = ""
        meta_desc = soup.find('meta', attrs={'name': 'description'})
        if meta_desc:
            description = meta_desc.get('content', '').strip()
            
        return {
            'domain': url, # or extract domain properly
            'title': title,
            'description': description[:200], # Truncate
            'tech_stack': ", ".join(detected_tech)
        }

    except Exception as e:
        # print(f"[-] Error fetching {url}: {e}")
        return None

def process_capture(capture):
    """Wrapper to handle retry logic for 429s manually if needed, though requests handles some."""
    retries = 2
    for i in range(retries):
        try:
            return check_url(capture)
        except requests.exceptions.TooManyRequests:
            wait_time = 2 ** (i + 1)
            print(f"[*] Rate limited. Sleeping {wait_time}s...")
            time.sleep(wait_time)
            continue
        except Exception:
            return None
    return None

def mine():
    print(f"[*] Starting Common Crawl Miner (Workers: {MAX_WORKERS})")
    init_csv()
    
    cdx = cdx_toolkit.CDXFetcher(source='cc')
    
    # Limit to a recent index for relevance
    # Search for .com domains, limit to 100 for this demo script to avoid infinite run
    print(f"[*] Querying Index for {SEARCH_PATTERN}...")
    
    # limit=100 is for safety in this environment. Remove for full scale.
    captures = cdx.iter(url=SEARCH_PATTERN, status='200', limit=100, filter=['status:200'])
    
    found_count = 0
    
    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        future_to_capture = {executor.submit(process_capture, capture): capture for capture in captures}
        
        for future in as_completed(future_to_capture):
            result = future.result()
            if result:
                found_count += 1
                print(f"[+] Found {result['tech_stack']}: {result['title']}")
                
                # Append to CSV
                with open(OUTPUT_FILE, 'a', newline='', encoding='utf-8') as f:
                    writer = csv.writer(f)
                    writer.writerow([
                        result['domain'],
                        result['title'],
                        result['description'],
                        result['tech_stack']
                    ])

    print(f"[*] Mining complete. Found {found_count} target companies.")

if __name__ == "__main__":
    mine()

