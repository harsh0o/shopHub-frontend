import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { Product } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppDispatch } from '@/store';
import { addToCart } from '@/store/slices/cartSlice';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}
const API_BASE_URL = import.meta.env.VITE_API_IMAGE_URL || 'http://localhost:5000/';

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    dispatch(addToCart(product));
    toast.success(`${product.name} added to cart`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <Link to={`/product/${product.slug}`}>
      <Card className="group overflow-hidden h-full hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={`${API_BASE_URL}${product.image_url}` || '/placeholder.svg'}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {product.stock <= 5 && product.stock > 0 && (
            <Badge className="absolute top-3 left-3 bg-warning text-warning-foreground">
              Low Stock
            </Badge>
          )}
          {product.stock === 0 && (
            <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground">
              Out of Stock
            </Badge>
          )}
          
          {/* Quick Actions */}
          <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full shadow-lg"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full shadow-lg"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Category */}
          {product.category && (
            <Badge variant="secondary" className="mb-2 text-xs">
              {product.category.name}
            </Badge>
          )}

          {/* Name */}
          <h3 className="font-semibold text-base line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-primary">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs text-muted-foreground">
              {product.stock} in stock
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
