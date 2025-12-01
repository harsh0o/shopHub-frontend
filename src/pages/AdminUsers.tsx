import { useEffect, useState } from 'react';
import { Search, UserCog, Loader2, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { usersApi } from '@/services/api';
import { User } from '@/types';
import { SEOHead } from '@/components/common/SEOHead';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Pagination } from '@/components/products/Pagination';
import { toast } from 'sonner';
import { PaginationMeta } from '@/types';

type UserTab = 'all' | 'admins' | 'customers';

const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<UserTab>('all');
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [promoteId, setPromoteId] = useState<string | null>(null);
  const [demoteId, setDemoteId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchUsers = async (tab: UserTab, page: number = 1) => {
    setLoading(true);
    try {
      let response;
      const params = { page, limit: 10 };
      
      switch (tab) {
        case 'admins':
          response = await usersApi.getAdmins(params);
          break;
        case 'customers':
          response = await usersApi.getCustomers(params);
          break;
        default:
          response = await usersApi.getAllUsers(params);
      }
      
      setUsers(response.data.data || []);
      setMeta(response.data.meta || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(activeTab, 1);
  }, [activeTab]);

  const handlePageChange = (page: number) => {
    fetchUsers(activeTab, page);
  };

  const handlePromote = async () => {
    if (!promoteId) return;
    try {
      await usersApi.promoteToAdmin(promoteId);
      toast.success('User promoted to admin');
      setPromoteId(null);
      fetchUsers(activeTab, meta.page);
    } catch (error) {
      toast.error('Failed to promote user');
    }
  };

  const handleDemote = async () => {
    if (!demoteId) return;
    try {
      await usersApi.demoteToCustomer(demoteId);
      toast.success('Admin demoted to customer');
      setDemoteId(null);
      fetchUsers(activeTab, meta.page);
    } catch (error) {
      toast.error('Failed to demote user');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await usersApi.deleteUser(deleteId);
      toast.success('User deleted successfully');
      setDeleteId(null);
      fetchUsers(activeTab, meta.page);
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'default';
      case 'admin':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <>
      <SEOHead title="Manage Users" description="Super admin user management" />

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground">Manage users and their roles</p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as UserTab)}>
          <TabsList>
            <TabsTrigger value="all">All Users</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {/* Table */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No users found
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.uuid}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell className="text-muted-foreground">{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)} className="capitalize">
                            {user.role.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.is_active ? 'default' : 'destructive'}>
                            {user.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(user.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {user.role === 'customer' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPromoteId(user.uuid)}
                                title="Promote to Admin"
                              >
                                <ChevronUp className="h-4 w-4 mr-1" />
                                Promote
                              </Button>
                            )}
                            {user.role === 'admin' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDemoteId(user.uuid)}
                                title="Demote to Customer"
                              >
                                <ChevronDown className="h-4 w-4 mr-1" />
                                Demote
                              </Button>
                            )}
                            {user.role !== 'super_admin' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setDeleteId(user.uuid)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Promote Confirmation */}
      <AlertDialog open={!!promoteId} onOpenChange={() => setPromoteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Promote User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to promote this user to Admin? They will gain access to product management features.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePromote}>
              Promote to Admin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Demote Confirmation */}
      <AlertDialog open={!!demoteId} onOpenChange={() => setDemoteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Demote Admin</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to demote this admin to customer? They will lose access to admin features.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDemote} className="bg-warning text-warning-foreground hover:bg-warning/90">
              Demote to Customer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AdminUsers;
