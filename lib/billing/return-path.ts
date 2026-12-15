// Only the pricing page may set a post-login destination.
const key = 'toppick-pricing-return';

export function setPricingReturn(enabled: boolean, cycle: 'monthly' | 'yearly' = 'yearly') {
  try {
    if (enabled) sessionStorage.setItem(key, Date.now() + ':' + cycle);
    else sessionStorage.removeItem(key);
  } catch { /* Storage is optional. */ }
}

export function afterLogin() {
  try {
    const [started, cycle] = (sessionStorage.getItem(key) ?? '').split(':');
    sessionStorage.removeItem(key);
    const elapsed = Date.now() - Number(started);
    if (elapsed >= 0 && elapsed < 30 * 60_000) return cycle === 'monthly' ? '/pricing?plan=monthly#plans' : '/pricing#plans';
  } catch { /* Use the dashboard when storage is unavailable. */ }
  return '/';
}
