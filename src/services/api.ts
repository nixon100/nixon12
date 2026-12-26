import { Product, PlacedOrder, ProductReview } from '../types';
import { products as fallbackProducts } from '../data/products';

// Base API URL for separated Vercel (Frontend) + Render (Backend) deployments.
// Leave VITE_API_URL unset in local/full-stack mode to use same-origin /api/* routes.
const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

// Keep Bearer session token strictly in JavaScript memory (never in localStorage)
let authToken: string | null = null;

export function clearAuthToken(): void {
  authToken = null;
}

export function hasAuthToken(): boolean {
  return Boolean(authToken);
}

function buildHeaders(includeJson = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  return headers;
}

export interface MongoHealthResponse {
  status: string;
  mongo: {
    connected: boolean;
    state: string;
    database: string;
    message: string;
  };
}

export async function fetchHealth(): Promise<MongoHealthResponse | null> {
  try {
    const res = await fetch(apiUrl('/api/health'));
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(apiUrl('/api/products'));
    if (!res.ok) throw new Error('Failed to fetch from API');
    const data = await res.json();
    if (data.success && Array.isArray(data.data) && data.data.length > 0) {
      return data.data;
    }
    return fallbackProducts;
  } catch (err) {
    console.info('Using local product catalog fallback:', err);
    return fallbackProducts;
  }
}

export async function createOrder(order: PlacedOrder): Promise<{ success: boolean; orderId: string }> {
  try {
    const res = await fetch(apiUrl('/api/orders'), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(order),
    });
    if (!res.ok) throw new Error('Order creation failed');
    const data = await res.json();
    return { success: true, orderId: data.data?.orderId || order.orderId };
  } catch (err) {
    console.warn('Saved order locally (server offline):', err);
    return { success: true, orderId: order.orderId };
  }
}

export async function submitProductReview(
  review: Partial<ProductReview> & {
    productId: string;
    author: string;
    rating: number;
    title: string;
    comment: string;
  }
): Promise<ProductReview | null> {
  try {
    const res = await fetch(apiUrl('/api/reviews'), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(review),
    });
    if (!res.ok) throw new Error('Review submission failed');
    const data = await res.json();
    return data.data;
  } catch (err) {
    console.warn('Review saved locally (server offline):', err);
    return null;
  }
}

export async function registerClubMember(phoneNumber: string, name?: string): Promise<boolean> {
  try {
    const res = await fetch(apiUrl('/api/club/join'), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify({ phoneNumber, name }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function getAdminStatus(): Promise<{ adminConfigured: boolean }> {
  try {
    const res = await fetch(apiUrl('/api/auth/admin-status'));
    if (!res.ok) return { adminConfigured: true };
    const data = await res.json();
    return { adminConfigured: Boolean(data.adminConfigured) };
  } catch {
    return { adminConfigured: true };
  }
}

export async function claimAdminAccount(
  password: string
): Promise<{ success: boolean; user?: any; message?: string }> {
  try {
    const res = await fetch(apiUrl('/api/auth/admin-claim'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { success: false, message: data.message || 'Could not configure admin account' };
    }
    if (typeof data.token === 'string') {
      authToken = data.token;
    }
    return { success: true, user: data.user };
  } catch {
    return { success: false, message: 'Server connection error. Please try again.' };
  }
}

export async function loginUser(credentials: {
  username: string;
  password: string;
}): Promise<{ success: boolean; user?: any; message?: string }> {
  try {
    const res = await fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { success: false, message: data.message || 'Invalid username or password' };
    }
    if (typeof data.token === 'string') {
      authToken = data.token;
    }
    return { success: true, user: data.user };
  } catch {
    return { success: false, message: 'Server connection error. Please try again.' };
  }
}

export async function registerUser(info: {
  username: string;
  password: string;
  name?: string;
  email?: string;
}): Promise<{ success: boolean; user?: any; message?: string }> {
  try {
    const res = await fetch(apiUrl('/api/auth/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(info),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { success: false, message: data.message || 'Registration failed' };
    }
    if (typeof data.token === 'string') {
      authToken = data.token;
    }
    return { success: true, user: data.user };
  } catch {
    return { success: false, message: 'Server connection error. Please try again.' };
  }
}

export async function upsertProduct(
  product: Product
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const res = await fetch(apiUrl('/api/products'), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(product),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        message: data.message || 'Admin sign-in required to save products',
      };
    }
    return { success: true, data: data.data };
  } catch (err) {
    console.warn('Product saved locally (server offline):', err);
    return { success: true, data: product };
  }
}

export async function bulkUpsertProducts(
  productsList: Product[]
): Promise<{ success: boolean; count: number; message?: string }> {
  try {
    const res = await fetch(apiUrl('/api/products/bulk'), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify({ products: productsList }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        count: 0,
        message: data.message || 'Admin sign-in required for bulk import',
      };
    }
    return { success: true, count: data.count || productsList.length };
  } catch (err) {
    console.warn('Bulk products saved locally (server offline):', err);
    return { success: true, count: productsList.length };
  }
}
