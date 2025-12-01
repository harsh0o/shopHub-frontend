import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginationProps {
  meta: PaginationMeta | undefined;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  showLimitSelector?: boolean;
  limitOptions?: number[];
}

export function Pagination({ 
  meta, 
  onPageChange,
  onLimitChange,
  showLimitSelector = true,
  limitOptions = [5, 10, 20, 50, 100]
}: PaginationProps) {
  
  // Always show something for debugging XP
  if (!meta) {
    return (
      <div className="w-full p-4 bg-red-100 border-2 border-red-500 rounded">
        <p className="text-red-800 font-bold">⚠️ Pagination Error: meta is undefined!</p>
        <p className="text-sm">Check if your API is returning pagination data correctly.</p>
      </div>
    );
  }

  const { page, totalPages, total, limit } = meta;

  // Show debug info if data seems wrong 0_o
  if (total === 0 || totalPages === 0) {
    return (
      <div className="w-full p-4 bg-yellow-100 border-2 border-yellow-500 rounded">
        <p className="text-yellow-800 font-bold">ℹ️ No pagination needed</p>
        <p className="text-sm">Total items: {total}, Total pages: {totalPages}</p>
      </div>
    );
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showPages = 5;
    
    if (totalPages <= showPages) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    pages.push(1);

    if (page > 3) {
      pages.push('...');
    }

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }

    if (page < totalPages - 2) {
      pages.push('...');
    }

    if (!pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t border-border bg-card rounded-lg">
      {/* Results info */}
      <div className="text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground">{startItem}</span> to{' '}
        <span className="font-medium text-foreground">{endItem}</span> of{' '}
        <span className="font-medium text-foreground">{total}</span> results
      </div>

      {/* Pagination controls */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Limit selector */}
        {showLimitSelector && onLimitChange && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              Per page:
            </span>
            <Select
              value={limit?.toString() || '10'}
              onValueChange={(value) => {
                console.log('Limit changed to:', value);
                onLimitChange(Number(value));
              }}
            >
              <SelectTrigger className="w-[70px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {limitOptions.map((option) => (
                  <SelectItem key={option} value={option.toString()}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Page navigation */}
        <div className="flex items-center gap-1">
          {/* First page */}
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() => {
              console.log('Going to first page');
              onPageChange(1);
            }}
            disabled={page === 1}
            title="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Previous page */}
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() => {
              console.log('Going to previous page:', page - 1);
              onPageChange(page - 1);
            }}
            disabled={page === 1}
            title="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Page numbers */}
          <div className="hidden sm:flex items-center gap-1">
            {getPageNumbers().map((pageNum, index) =>
              pageNum === '...' ? (
                <span 
                  key={`ellipsis-${index}`} 
                  className="px-2 text-muted-foreground"
                >
                  ...
                </span>
              ) : (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? 'default' : 'outline'}
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => {
                    console.log('Going to page:', pageNum);
                    onPageChange(pageNum as number);
                  }}
                >
                  {pageNum}
                </Button>
              )
            )}
          </div>

          {/* Current page indicator for mobile */}
          <div className="sm:hidden px-3 py-1.5 text-sm font-medium border rounded-md">
            {page} / {totalPages}
          </div>

          {/* Next page */}
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() => {
              console.log('Going to next page:', page + 1);
              onPageChange(page + 1);
            }}
            disabled={page === totalPages}
            title="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Last page */}
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() => {
              console.log('Going to last page:', totalPages);
              onPageChange(totalPages);
            }}
            disabled={page === totalPages}
            title="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}