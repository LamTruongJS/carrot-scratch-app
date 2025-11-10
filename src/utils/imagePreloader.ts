/**
 * Preload an image and return a promise that resolves when the image is loaded
 */
export function preloadImage(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Skip if URL is empty or invalid
    if (!url || url.trim() === '') {
      resolve();
      return;
    }

    // Check if image is already cached
    const img = new Image();
    
    // Handle both success and error
    img.onload = () => {
      resolve();
    };
    
    img.onerror = () => {
      // Still resolve to not block the app if one image fails
      console.warn(`⚠️ Failed to preload image: ${url}`);
      resolve();
    };
    
    // Set crossOrigin for CORS if needed
    if (url.startsWith('http://') || url.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    
    // Start loading
    img.src = url;
    
    // Timeout after 10 seconds per image
    setTimeout(() => {
      if (!img.complete) {
        console.warn(`⏱️ Image preload timeout: ${url}`);
        resolve(); // Resolve anyway to not block
      }
    }, 10000);
  });
}

/**
 * Preload multiple images and return a promise that resolves when all are loaded
 */
export async function preloadImages(urls: string[]): Promise<void> {
  const uniqueUrls = Array.from(new Set(urls.filter(url => url && url.trim() !== '')));
  
  if (uniqueUrls.length === 0) {
    return;
  }
  
  console.log(`🖼️ Preloading ${uniqueUrls.length} images...`);
  
  try {
    await Promise.all(uniqueUrls.map(url => preloadImage(url)));
    console.log(`✅ All ${uniqueUrls.length} images preloaded`);
  } catch (error) {
    console.error('❌ Error preloading images:', error);
    // Don't throw, just log - we want to continue even if some images fail
  }
}

