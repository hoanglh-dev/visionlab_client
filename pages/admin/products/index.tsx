import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import Head from 'next/head';
import { getProducts, deleteProduct, createProduct, updateProduct } from '@/pages/api/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { FiPlus, FiSearch, FiEdit, FiTrash2, FiExternalLink } from 'react-icons/fi';

interface Product {
  id: string;
  title: string;
  productUrl: string;
  description: string;
  createdAt: string;
  updatedAt?: string;
}

const ProductsManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  
  // Form states
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    productUrl: '',
    description: ''
  });

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      setApiError(null);
      const response = await getProducts();
      
      if (response.data) {
        setProducts(response.data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      setError('Failed to fetch products. Please try again later.');
      console.error('Error fetching products:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      await deleteProduct(id);
      setSuccessMessage('Product deleted successfully');
      fetchProducts();
    } catch (err) {
      setError('Failed to delete product. Please try again.');
      console.error('Error deleting product:', err);
    } finally {
      setDeleteLoading(null);
    }
  };

  const openCreateDialog = () => {
    setCurrentProduct(undefined);
    setApiError(null);
    setIsFormDialogOpen(true);
    setFormData({
      title: '',
      productUrl: '',
      description: ''
    });
  };

  const openEditDialog = (product: Product) => {
    setCurrentProduct(product);
    setApiError(null);
    setIsFormDialogOpen(true);
    setFormData({
      title: product.title,
      productUrl: product.productUrl,
      description: product.description
    });
  };

  const handleFormDialogChange = (open: boolean) => {
    if (!open) {
      setApiError(null);
    }
    setIsFormDialogOpen(open);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setApiError(null);
      setIsSubmitting(true);
      
      if (currentProduct) {
        // Update existing product
        const response = await updateProduct(currentProduct.id, formData);
        if (!response.isSuccess) {
          setApiError(response.message || 'Failed to update product');
          return;
        }
        setSuccessMessage(`Product "${formData.title}" has been updated successfully`);
      } else {
        // Create new product
        const response = await createProduct(formData);
        if (!response) {
          setApiError('Failed to create product. Invalid response from server.');
          return;
        }
        setSuccessMessage(`Product "${formData.title}" has been created successfully`);
      }
      
      // Refresh products list
      await fetchProducts();
      
      // Close the form dialog
      handleFormDialogChange(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (err) {
      console.error('Error saving product:', err);
      if ((err as any).response?.data?.message) {
        setApiError((err as any).response.data.message);
      } else {
        setApiError('Failed to save product. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Products Management - Admin</title>
      </Head>
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Products Management</h1>
              <p className="text-muted-foreground mt-1">Create, update and manage research products</p>
            </div>
            <div className="flex items-center">
              <Button onClick={openCreateDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <FiPlus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </div>
          </div>

          {/* Search form */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Search & Filter</h2>
              <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="keyword" className="block text-sm font-medium mb-1">Keyword</label>
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      type="text"
                      id="keyword"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="Search by title or description"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex items-end">
                  <Button type="submit" className="gap-2">
                    <FiSearch className="h-4 w-4" />
                    Search
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {successMessage && (
            <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-lg">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {apiError && (
            <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 rounded-lg">
              {apiError}
            </div>
          )}

          {/* Products grid */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="p-0">
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <div className="text-lg">No products found</div>
                  <p className="mt-1">Try adjusting your search criteria or add a new product</p>
                </div>
              ) : (
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <div key={product.id} className="rounded-lg border bg-card shadow-sm overflow-hidden flex flex-col">
                      {/* Card Header */}
                      <div className="p-6 pb-4 bg-muted/30 border-b">
                        <h3 className="text-xl font-semibold mb-2">{product.title}</h3>
                        <p className="text-muted-foreground line-clamp-2">{product.description}</p>
                      </div>
                      
                      {/* Card Content */}
                      <div className="p-6 flex-1 flex flex-col">
                        {product.productUrl && (
                          <a 
                            href={product.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 hover:underline mb-4"
                          >
                            <FiExternalLink className="h-4 w-4" />
                            View Product
                          </a>
                        )}
                        
                        {/* Meta Information */}
                        <div className="text-xs text-muted-foreground mt-auto pt-4 border-t">
                          <div>Created: {new Date(product.createdAt).toLocaleDateString()}</div>
                          {product.updatedAt && <div>Updated: {new Date(product.updatedAt).toLocaleDateString()}</div>}
                        </div>
                      </div>
                      
                      {/* Card Actions */}
                      <div className="p-4 bg-muted/20 border-t flex justify-end space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openEditDialog(product)}
                          className="h-8 gap-1"
                        >
                          <FiEdit className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDelete(product.id)}
                          className="h-8 gap-1 text-destructive border-destructive/20 hover:bg-destructive/10"
                          disabled={deleteLoading === product.id}
                        >
                          {deleteLoading === product.id ? (
                            <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-destructive"></div>
                          ) : (
                            <FiTrash2 className="h-3.5 w-3.5" />
                          )}
                          <span>{deleteLoading === product.id ? 'Deleting...' : 'Delete'}</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Form Dialog */}
          {isFormDialogOpen && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-background rounded-lg shadow-lg w-full max-w-2xl mx-4">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-semibold">
                    {currentProduct ? 'Edit Product' : 'Add New Product'}
                  </h2>
                </div>
                <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="title" className="text-sm font-medium">
                      Title
                    </label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="productUrl" className="text-sm font-medium">
                      Product URL
                    </label>
                    <Input
                      id="productUrl"
                      type="url"
                      value={formData.productUrl}
                      onChange={(e) => setFormData({ ...formData, productUrl: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="description" className="text-sm font-medium">
                      Description
                    </label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      rows={4}
                    />
                  </div>

                  <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleFormDialogChange(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Saving...' : currentProduct ? 'Update Product' : 'Add Product'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
};

export default ProductsManagement;
