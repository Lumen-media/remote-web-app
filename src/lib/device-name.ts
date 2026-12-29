/**
 * Detects the device name from User-Agent string
 * Returns a friendly name for the device
 */
export function getDeviceName(): string {
  const ua = navigator.userAgent;
  
  // Detect brand and model
  const brandMatch = ua.match(/(iPhone|iPad|iPod|Android|Web)[OT]?/i) || ua.match(/(Samsung|Galaxy|Pixel|OnePlus|Xiaomi|Huawei|Oppo|Vivo|Realme)/i);
  const brand = brandMatch?.[1]?.toLowerCase() || 'web';
  
  let model = 'device';
  
  // Detect specific models
  if (/iPhone\s(\d+)/.test(ua)) {
    const match = ua.match(/iPhone\s(\d+)/);
    if (match) {
      model = `iPhone ${match[1]}`;
    }
  } else if (/iPad/.test(ua)) {
    model = 'iPad';
  } else if (/Android.*Mobile/.test(ua)) {
    const modelMatch = ua.match(/Android\s[0-9]+;\s*(?:Linux;\s*)?(?:Mobile;|Tablet;)?\s*([^;]+)/);
    if (modelMatch) {
      model = modelMatch[1].split(';')[0];
    }
  } else if (/Samsung\sGalaxy\s/.test(ua)) {
    model = 'Samsung Galaxy';
  }
  
  // Clean up for display
  const cleanModel = model.toLowerCase().replace(/[^a-z0-9\- ]/g, '').trim();
  
  return `${brand}-${cleanModel}`.replace(/\s+/g, '-').substring(0, 20) || 'lumen-pwa';
}