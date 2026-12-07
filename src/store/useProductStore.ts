import { isAxiosError } from 'axios';
import { create } from 'zustand';
import { apiClient } from '../api/client';
import type { Product, ProductCreatePayload, RequestState } from '../types/product';

interface FastApiErrorBody {
  detail?: string | Array<{ msg?: string }>;
}

interface ProductStore {
  productsState: RequestState<Product[]>;
  activeCategory: string | undefined;
  creating: boolean;
  createError: string | null;
  fetchProducts: (category?: string) => Promise<void>;
  simulateError: () => Promise<void>;
  addProduct: (payload: ProductCreatePayload) => Promise<boolean>;
}

function extractErrorMessage(err: unknown): string {
  if (isAxiosError<FastApiErrorBody>(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg ?? 'Ошибка валидации').join('; ');
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'Неизвестная ошибка запроса';
}

export const useProductStore = create<ProductStore>((set, get) => ({
  productsState: { status: 'idle' },
  activeCategory: undefined,
  creating: false,
  createError: null,

  fetchProducts: async (category?: string) => {
    set({ productsState: { status: 'loading' }, activeCategory: category });
    try {
      const response = await apiClient.get<Product[]>('/api/products', {
        params: category ? { category } : undefined,
      });
      set({ productsState: { status: 'success', data: response.data } });
    } catch (err) {
      set({ productsState: { status: 'error', error: extractErrorMessage(err) } });
    }
  },

  simulateError: async () => {
    set({ productsState: { status: 'loading' } });
    try {
      await apiClient.get('/api/products/simulate-error');
    } catch (err) {
      set({ productsState: { status: 'error', error: extractErrorMessage(err) } });
    }
  },

  addProduct: async (payload: ProductCreatePayload) => {
    set({ creating: true, createError: null });
    try {
      const response = await apiClient.post<Product>('/api/products', payload);
      const current = get().productsState;
      const filter = get().activeCategory;
      const matchesFilter = !filter || filter.toLowerCase() === response.data.category.toLowerCase();

      if (current.status === 'success' && matchesFilter) {
        set({
          productsState: { status: 'success', data: [...current.data, response.data] },
          creating: false,
        });
      } else {
        set({ creating: false });
        if (!matchesFilter) {
          await get().fetchProducts(undefined);
        } else {
          await get().fetchProducts(filter);
        }
      }
      return true;
    } catch (err) {
      set({ creating: false, createError: extractErrorMessage(err) });
      return false;
    }
  },
}));
