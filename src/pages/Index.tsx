import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchPublicProducts, setFilters } from '@/store/slices/productSlice';
import { useDebounce } from '@/hooks/useDebounce';
import { SEOHead } from '@/components/common/SEOHead';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductFilters } from '@/components/products/ProductFilters';
import { Pagination } from '@/components/products/Pagination';

const Index = () => {
  const dispatch = useAppDispatch();
  const { products, loading, filters, meta } = useAppSelector((state) => state.products);
  const [searchValue, setSearchValue] = useState(filters.search);
  const debouncedSearch = useDebounce(searchValue, 300);

  useEffect(() => {
    dispatch(setFilters({ search: debouncedSearch, page: 1 }));
  }, [debouncedSearch, dispatch]);

  useEffect(() => {
    dispatch(fetchPublicProducts(filters));
  }, [dispatch, filters]);

  const handlePageChange = (page: number) => {
    dispatch(setFilters({ page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLimitChange = (newLimit: number) => {
    dispatch(setFilters({ limit: newLimit, page: 1 }));
  };

  return (
    <>
      <SEOHead
        title="Shop Premium Products"
        description="Discover our curated collection of premium products. Shop the latest trends with fast shipping and excellent customer service."
        keywords="shop, products, e-commerce, premium, online store"
      />


      {/* Products Section */}
      <section className="container py-8 md:py-12">
        {/* Filters */}
        <div className="mb-8">
          <ProductFilters
            searchValue={searchValue}
            onSearchChange={setSearchValue}
          />
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {products.length} of {meta.total} products
          </p>
        </div>

        {/* Product Grid */}
        <ProductGrid products={products} loading={loading} />

        {/* Pagination */}
        <div className="mt-8">
          <Pagination
              meta={meta}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              showLimitSelector={true}
              limitOptions={[5, 10, 20, 50]}
            />
        </div>
      </section>
    </>
  );
};

export default Index;
