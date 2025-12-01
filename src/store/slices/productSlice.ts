import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, ProductFilters, PaginationMeta, Category } from '@/types';
import { productsApi, categoriesApi } from '@/services/api';

interface ProductState {
  products: Product[];
  adminProducts: Product[];
  currentProduct: Product | null;
  categories: Category[];
  filters: ProductFilters;
  meta: PaginationMeta;
  loading: boolean;
  error: string | null;
}

const initialFilters: ProductFilters = {
  search: '',
  category_id: null,
  sort_by: 'created_at',
  sort_order: 'desc',
  min_price: null,
  max_price: null,
  page: 1,
  limit: 10,
};

const initialState: ProductState = {
  products: [],
  adminProducts: [],
  currentProduct: null,
  categories: [],
  filters: initialFilters,
  meta: { page: 1, limit: 12, total: 0, totalPages: 0 },
  loading: false,
  error: null,
};

export const fetchPublicProducts = createAsyncThunk(
  'products/fetchPublic',
  async (filters: Partial<ProductFilters>, { rejectWithValue }) => {
    try {
      const params: Record<string, string | number | null | undefined> = {
        page: filters.page || 1,
        limit: filters.limit || 12,
      };
      
      if (filters.search) params.search = filters.search;
      if (filters.category_id) params.category_id = filters.category_id;
      if (filters.sort_by) params.sort_by = filters.sort_by;
      if (filters.sort_order) params.sort_order = filters.sort_order;
      if (filters.min_price) params.min_price = filters.min_price;
      if (filters.max_price) params.max_price = filters.max_price;
      
      const response = await productsApi.getPublicProducts(params);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const fetchAdminProducts = createAsyncThunk(
  'products/fetchAdmin',
  async (filters: Partial<ProductFilters>, { rejectWithValue }) => {
    try {
      const params: Record<string, string | number | null | undefined> = {
        page: filters.page || 1,
        limit: filters.limit || 10,
      };
      
      if (filters.search) params.search = filters.search;
      if (filters.category_id) params.category_id = filters.category_id;
      if (filters.sort_by) params.sort_by = filters.sort_by;
      if (filters.sort_order) params.sort_order = filters.sort_order;
      
      const response = await productsApi.getMyProducts(params);
      return response.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const fetchProductBySlug = createAsyncThunk(
  'products/fetchBySlug',
  async (slug: string, { rejectWithValue }) => {
    try {
      const response = await productsApi.getProductBySlug(slug);
      return response.data.data.product;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Product not found');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await categoriesApi.getPublicCategories();
      return response.data.data.categories;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await productsApi.createProduct(formData);
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ uuid, formData }: { uuid: string; formData: FormData }, { rejectWithValue }) => {
    try {
      const response = await productsApi.updateProduct(uuid, formData);
      return response.data.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (uuid: string, { rejectWithValue }) => {
    try {
      await productsApi.deleteProduct(uuid);
      return uuid;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err.response?.data?.message || 'Failed to delete product');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ProductFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialFilters;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch public products
      .addCase(fetchPublicProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPublicProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data || [];
        state.meta = action.payload.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 };
      })
      .addCase(fetchPublicProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch admin products
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.adminProducts = action.payload.data || [];
        state.meta = action.payload.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 };
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch by slug
      .addCase(fetchProductBySlug.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload || [];
      })
      // Create product
      .addCase(createProduct.fulfilled, (state, action) => {
        state.adminProducts.unshift(action.payload);
      })
      // Update product
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.adminProducts.findIndex(p => p.uuid === action.payload.uuid);
        if (index !== -1) {
          state.adminProducts[index] = action.payload;
        }
      })
      // Delete product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.adminProducts = state.adminProducts.filter(p => p.uuid !== action.payload);
      });
  },
});

export const { setFilters, resetFilters, clearCurrentProduct, clearError } = productSlice.actions;
export default productSlice.reducer;
