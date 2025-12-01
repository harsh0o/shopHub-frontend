import { useEffect } from 'react';
import { Filter, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { setFilters, resetFilters, fetchCategories } from '@/store/slices/productSlice';
import { SearchInput } from '@/components/common/SearchInput';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface ProductFiltersProps {
  onSearchChange: (value: string) => void;
  searchValue: string;
}

export function ProductFilters({ onSearchChange, searchValue }: ProductFiltersProps) {
  const dispatch = useAppDispatch();
  const { categories, filters } = useAppSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
  }, []);

  const handleCategoryChange = (value: string) => {
    dispatch(setFilters({ category_id: value === 'all' ? null : Number(value), page: 1 }));
  };

  const handleSortChange = (value: string) => {
    const [sort_by, sort_order] = value.split('-') as ['price' | 'name' | 'created_at', 'asc' | 'desc'];
    dispatch(setFilters({ sort_by, sort_order, page: 1 }));
  };

  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    const numValue = value ? Number(value) : null;
    if (type === 'min') {
      dispatch(setFilters({ min_price: numValue, page: 1 }));
    } else {
      dispatch(setFilters({ max_price: numValue, page: 1 }));
    }
  };

  const handleReset = () => {
    dispatch(resetFilters());
    onSearchChange('');
  };

  const hasActiveFilters =
    filters.category_id ||
    filters.min_price ||
    filters.max_price ||
    filters.sort_by !== 'created_at' ||
    filters.sort_order !== 'desc' ||
    searchValue;

  const FilterControls = () => (
    <div className="space-y-4">
      {/* Category */}
      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={filters.category_id?.toString() || 'all'}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sort */}
      <div className="space-y-2">
        <Label>Sort By</Label>
        <Select
          value={`${filters.sort_by}-${filters.sort_order}`}
          onValueChange={handleSortChange}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at-desc">Newest First</SelectItem>
            <SelectItem value="created_at-asc">Oldest First</SelectItem>
            <SelectItem value="price-asc">Price: Low to High</SelectItem>
            <SelectItem value="price-desc">Price: High to Low</SelectItem>
            <SelectItem value="name-asc">Name: A to Z</SelectItem>
            <SelectItem value="name-desc">Name: Z to A</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <Label>Price Range</Label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.min_price || ''}
            onChange={(e) => handlePriceChange('min', e.target.value)}
            className="flex-1"
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.max_price || ''}
            onChange={(e) => handlePriceChange('max', e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" onClick={handleReset} className="w-full">
          <X className="h-4 w-4 mr-2" />
          Reset Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      {/* Search */}
      <SearchInput
        value={searchValue}
        onChange={onSearchChange}
        placeholder="Search products..."
        className="flex-1"
      />

      {/* Desktop Filters */}
      <div className="hidden lg:flex items-center gap-4">
        <Select
          value={filters.category_id?.toString() || 'all'}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={`${filters.sort_by}-${filters.sort_order}`}
          onValueChange={handleSortChange}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at-desc">Newest First</SelectItem>
            <SelectItem value="price-asc">Price: Low to High</SelectItem>
            <SelectItem value="price-desc">Price: High to Low</SelectItem>
            <SelectItem value="name-asc">Name: A to Z</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Mobile Filter Sheet */}
      <Sheet>
        <SheetTrigger asChild className="lg:hidden">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 h-2 w-2 rounded-full bg-primary" />
            )}
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="mt-6">
            <FilterControls />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
