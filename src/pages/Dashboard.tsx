import { useEffect, useState } from 'react';
import { Package, Users, FolderTree, TrendingUp } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { dashboardApi } from '@/services/api';
import { SEOHead } from '@/components/common/SEOHead';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
const API_BASE_URL = import.meta.env.VITE_API_IMAGE_URL || 'http://localhost:5000/';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardApi.getStats();
        setStats(response.data.data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Products',
      value: stats?.stats?.myProducts || 0,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Total Users',
      value: stats?.stats?.totalCustomers || 0,
      icon: Users,
      color: 'text-info',
      bgColor: 'bg-info/10',
      superAdminOnly: true,
    },
    {
      title: 'Categories',
      value: stats?.stats?.totalCategories || 0,
      icon: FolderTree,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      superAdminOnly: true,
    },
    {
      title: 'Total Orders',
      value: stats?.stats?.totalOrders || 0,
      icon: TrendingUp,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Total Admin',
      value: stats?.stats?.totalAdmins || 0,
      icon: Users,
      color: 'text-success',
      bgColor: 'bg-success/10',
      superAdminOnly: true,
    },
  ];

  const filteredStats = statCards.filter(
    (stat) => !stat.superAdminOnly || user?.role === 'super_admin'
  );

  return (
    <>
      <SEOHead
        title="Dashboard"
        description="Admin dashboard for managing products, users, and categories"
      />

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Here's an overview of your store.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-24" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-16" />
                  </CardContent>
                </Card>
              ))
            : filteredStats.map((stat) => (
                <Card key={stat.title} className="animate-fade-in">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{stat.value.toLocaleString()}</div>
                  </CardContent>
                </Card>
              ))}
        </div>

        {/* Recent Products */}
        {stats?.recentProducts && stats.recentProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.recentProducts.map((product) => (
                  <div
                    key={product.uuid}
                    className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                      <img
                        src={`${API_BASE_URL}${product.image_url}` || '/placeholder.svg'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {product.stock} in stock
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default Dashboard;
