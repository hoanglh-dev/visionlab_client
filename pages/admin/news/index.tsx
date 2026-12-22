import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import Head from 'next/head';
import { getNews, deleteNews, createNews, updateNews, uploadNewsImage, NewsDto, NewsReqDto } from '@/pages/api/news';
import { format } from 'date-fns';
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiCalendar, FiMapPin, FiImage, FiMessageCircle, FiTag, FiCheck, FiX } from 'react-icons/fi';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { getAllCategories, createCategory } from '@/pages/api/news-category';
import Image from 'next/image';

const NewsManagement: React.FC = () => {
  const [news, setNews] = useState<NewsDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<NewsReqDto>({
    title: '',
    content: '',
    shortDescription: '',
    category: '',
    eventDate: '',
    eventLocation: '',
    imageUrl: ''
  });
  const [currentNewsId, setCurrentNewsId] = useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getNews(category, keyword);
      setNews(response.data.data);
    } catch (err) {
      setError('Failed to fetch news. Please try again later.');
      console.error('Error fetching news:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getAllCategories();
      if (response && response.data) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchNews();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNews();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this news item?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      await deleteNews(id);
      fetchNews(); // Refresh the list
    } catch (err) {
      alert('Failed to delete news item. Please try again.');
      console.error('Error deleting news:', err);
    } finally {
      setDeleteLoading(null);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      shortDescription: '',
      category: '',
      eventDate: '',
      eventLocation: '',
      imageUrl: ''
    });
    setCurrentNewsId(null);
    setValidationErrors({});
    setSelectedImage(null);
    setPreviewUrl(null);
    setImageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = async (id: string) => {
    try {
      setLoading(true);
      const newsItem = news.find(item => item.id === id);
      if (newsItem) {
        setFormData({
          title: newsItem.title,
          content: newsItem.content,
          shortDescription: newsItem.shortDescription || '',
          category: newsItem.category,
          eventDate: newsItem.eventDate || '',
          eventLocation: newsItem.eventLocation || '',
          imageUrl: newsItem.imageUrl || '',
        });
        setCurrentNewsId(id);
        setIsDialogOpen(true);
      }
    } catch (err) {
      console.error('Error loading news item for edit:', err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    
    if (!formData.content.trim()) {
      errors.content = 'Content is required';
    }
    
    if (!(formData.category ?? '').trim()) {
      errors.category = 'Category is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear validation error when typing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)/i)) {
      setImageError('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image size must be less than 5MB');
      return;
    }

    setImageError(null);
    setSelectedImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|jpg|png|gif|webp)/i)) {
      setImageError('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image size must be less than 5MB');
      return;
    }

    setImageError(null);
    setSelectedImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsFormSubmitting(true);
      
      if (currentNewsId) {
        // Update existing news
        const updated = await updateNews(currentNewsId, formData);
        if (!updated || !updated.isSuccess) {
          alert('Failed to update news. Please check validation errors or try again.');
          return;
        }
        
        // If there's a selected image, upload it
        if (selectedImage) {
          setUploadingImage(true);
          try {
            const imageUrl = await uploadNewsImage(currentNewsId, selectedImage);
            await updateNews(currentNewsId, { ...formData, imageUrl });
          } catch (error) {
            console.error('Error uploading image:', error);
            alert('News was updated but image upload failed. Please try again.');
          } finally {
            setUploadingImage(false);
          }
        }
        
        await fetchNews();
        setIsDialogOpen(false);
        resetForm();
      } else {
        // Create new news first
        const newsId = await createNews(formData);
        if (!newsId) {
          alert('Failed to create news. Please check validation errors or try again.');
          return;
        }
        
        // If there's a selected image, upload it
        if (selectedImage) {
          setUploadingImage(true);
          try {
            const imageUrl = await uploadNewsImage(newsId, selectedImage);
            await updateNews(newsId, { ...formData, imageUrl });
          } catch (error) {
            console.error('Error uploading image:', error);
            alert('News was created but image upload failed. You can edit the news to try uploading again.');
          } finally {
            setUploadingImage(false);
          }
        }
        
        // Refresh the list and close dialog
        await fetchNews();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (err) {
      console.error('Error saving news:', err);
      alert('Failed to save news. Please try again.');
    } finally {
      setIsFormSubmitting(false);
    }
  };

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special chars
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .trim();
  };

  const handleNewCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setNewCategory(name);
    setNewCategorySlug(generateSlug(name));
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      return;
    }

    try {
      setAddingCategory(true);
      await createCategory({ 
        name: newCategory,
        slug: newCategorySlug || generateSlug(newCategory),
        description: newCategoryDescription || undefined
      });
      await fetchCategories();
      
      setFormData(prev => ({
        ...prev,
        category: newCategory
      }));
      
      setNewCategory('');
      setNewCategorySlug('');
      setNewCategoryDescription('');
      setShowCategoryInput(false);
    } catch (err) {
      console.error('Error adding category:', err);
      alert('Failed to add category. Please try again.');
    } finally {
      setAddingCategory(false);
    }
  };

  return (
    <>
      <Head>
        <title>News Management - Admin</title>
      </Head>
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">News Management</h1>
              <p className="text-muted-foreground mt-1">Create, update and manage news articles</p>
            </div>
            <div className="flex items-center">
              <Button onClick={openCreateDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <FiPlus className="mr-2 h-4 w-4" />
                Add News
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
                      placeholder="Search by title or content"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="category" className="block text-sm font-medium mb-1">Category</label>
                  <div className="relative">
                    <FiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <select
                      id="category-filter"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">All Categories</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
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

          {error && (
            <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* News cards */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="p-0">
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : news.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <div className="text-lg">No news found</div>
                  <p className="mt-1">Try adjusting your search criteria</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Title</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Category</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Author</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Comments</th>
                        <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {news.map((item) => (
                        <tr key={item.id} className="border-b transition-colors hover:bg-muted/50">
                          <td className="p-4 align-middle">
                            <div className="flex items-center gap-4">
                              {item.imageUrl && (
                                <div className="h-16 w-16 relative rounded-md overflow-hidden bg-primary/10 flex-shrink-0">
                                  <Image
                                    src={item.imageUrl}
                                    alt={item.title}
                                    width={64}
                                    height={64}
                                    className="object-cover w-full h-full"
                                    unoptimized={true}
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.src = `https://placehold.co/300x225?text=${encodeURIComponent(item.title.trim())}`;
                                    }}
                                  />
                                </div>
                              )}
                              <div>
                                <div className="font-medium">{item.title}</div>
                                {item.shortDescription && (
                                  <div className="text-sm text-muted-foreground mt-1 line-clamp-1">
                                    {item.shortDescription}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-4 align-middle">
                            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-primary/10 text-primary">
                              {item.category}
                            </span>
                          </td>
                          <td className="p-4 align-middle">
                            <div className="text-sm">{item.authorName || 'Anonymous'}</div>
                          </td>
                          <td className="p-4 align-middle">
                            <div className="text-sm">
                              {format(new Date(item.publishedDate), 'dd MMM yyyy')}
                            </div>
                          </td>
                          <td className="p-4 align-middle">
                            <div className="inline-flex items-center gap-1">
                              <FiMessageCircle className="h-4 w-4 text-muted-foreground" />
                              <span>{item.commentsCount}</span>
                            </div>
                          </td>
                          <td className="p-4 align-middle text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => openEditDialog(item.id)}
                                className="h-8 gap-1"
                              >
                                <FiEdit className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDelete(item.id)}
                                className="h-8 gap-1 text-destructive border-destructive/20 hover:bg-destructive/10"
                                disabled={deleteLoading === item.id}
                              >
                                {deleteLoading === item.id ? (
                                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-destructive"></div>
                                ) : (
                                  <FiTrash2 className="h-3.5 w-3.5" />
                                )}
                                <span>{deleteLoading === item.id ? 'Deleting...' : 'Delete'}</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* News Create/Edit Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle className="text-2xl">{currentNewsId ? 'Edit News' : 'Create News'}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium mb-2">
                      Title <span className="text-destructive">*</span>
                    </label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className={cn(validationErrors.title && "border-destructive")}
                    />
                    {validationErrors.title && (
                      <p className="mt-1 text-sm text-destructive">{validationErrors.title}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="category" className="block text-sm font-medium mb-2">
                        Category <span className="text-destructive">*</span>
                      </label>
                      
                      {showCategoryInput ? (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="relative">
                              <FiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                              <Input
                                id="new-category"
                                value={newCategory}
                                onChange={handleNewCategoryChange}
                                className="pl-9"
                                placeholder="Enter category name"
                                autoFocus
                              />
                            </div>
                            
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4">/</span>
                              <Input
                                id="new-category-slug"
                                value={newCategorySlug}
                                onChange={(e) => setNewCategorySlug(e.target.value)}
                                className="pl-9"
                                placeholder="URL slug (auto-generated)"
                              />
                            </div>
                            
                            <div className="relative">
                              <Input
                                id="new-category-description"
                                value={newCategoryDescription}
                                onChange={(e) => setNewCategoryDescription(e.target.value)}
                                placeholder="Description (optional)"
                              />
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="flex-1 h-10 bg-green-500/10 hover:bg-green-500/20 text-green-500 border-green-500/20"
                              onClick={handleAddCategory}
                              disabled={addingCategory || !newCategory.trim() || !newCategorySlug.trim()}
                            >
                              {addingCategory ? (
                                <div className="animate-spin h-4 w-4 border-b-2 border-current mr-2" />
                              ) : (
                                <FiCheck className="h-4 w-4 mr-2" />
                              )}
                              <span>{addingCategory ? 'Creating...' : 'Create Category'}</span>
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              className="h-10 w-10 shrink-0 bg-muted hover:bg-muted/80"
                              onClick={() => setShowCategoryInput(false)}
                            >
                              <FiX className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <p className="text-xs text-muted-foreground">All fields except description are required</p>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <FiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <select
                              id="category"
                              name="category"
                              value={formData.category}
                              onChange={handleInputChange}
                              className={cn(
                                "pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                                validationErrors.category && "border-destructive"
                              )}
                            >
                              <option value="">Select Category</option>
                              {categories.map(cat => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                              ))}
                            </select>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-10 shrink-0 gap-1 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20"
                            onClick={() => setShowCategoryInput(true)}
                          >
                            <FiPlus className="h-4 w-4" />
                            <span className="hidden md:inline">New</span>
                          </Button>
                        </div>
                      )}
                      
                      {validationErrors.category && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.category}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="imageUpload" className="block text-sm font-medium mb-2">
                        Image
                      </label>

                      {imageError && (
                        <div className="mb-2 text-sm text-destructive">
                          {imageError}
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        {formData.imageUrl ? (
                          <div className="flex-1 relative border rounded-md overflow-hidden">
                            <img 
                              src={formData.imageUrl} 
                              alt="News image" 
                              className="w-full h-auto max-h-[120px] object-cover" 
                            />
                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              className="absolute top-1 right-1 h-6 w-6 rounded-full opacity-90"
                              onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                            >
                              <FiX className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : previewUrl ? (
                          <div className="flex-1 relative border rounded-md overflow-hidden">
                            <img 
                              src={previewUrl} 
                              alt="Preview" 
                              className="w-full h-auto max-h-[120px] object-cover" 
                            />
                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              className="absolute top-1 right-1 h-6 w-6 rounded-full opacity-90"
                              onClick={handleRemoveImage}
                            >
                              <FiX className="h-3 w-3" />
                            </Button>
                            <div className="absolute bottom-0 left-0 right-0 p-1 bg-background/80 backdrop-blur-sm text-xs truncate">
                              {selectedImage?.name} ({Math.round((selectedImage?.size ?? 0) / 1024)} KB)
                            </div>
                          </div>
                        ) : (
                          <div 
                            className="flex-1 border-2 border-dashed rounded-md h-[120px] flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                          >
                            <FiImage className="h-8 w-8 text-muted-foreground" />
                            <span className="text-sm text-center mt-2 px-2">Drag & drop or click to select</span>
                            <input
                              ref={fileInputRef}
                              type="file"
                              className="hidden"
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              onChange={handleFileChange}
                            />
                          </div>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        PNG, JPG, GIF or WebP (max. 5MB)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="shortDescription" className="block text-sm font-medium mb-2">
                      Short Description
                    </label>
                    <Input
                      id="shortDescription"
                      name="shortDescription"
                      value={formData.shortDescription || ''}
                      onChange={handleInputChange}
                      placeholder="Brief summary of the news article"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="eventDate" className="block text-sm font-medium mb-2">
                        Event Date
                      </label>
                      <div className="relative">
                        <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="eventDate"
                          name="eventDate"
                          type="date"
                          value={formData.eventDate || ''}
                          onChange={handleInputChange}
                          className="pl-9"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="eventLocation" className="block text-sm font-medium mb-2">
                        Event Location
                      </label>
                      <div className="relative">
                        <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="eventLocation"
                          name="eventLocation"
                          value={formData.eventLocation || ''}
                          onChange={handleInputChange}
                          className="pl-9"
                          placeholder="Location of the event"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="content" className="block text-sm font-medium mb-2">
                      Content <span className="text-destructive">*</span>
                    </label>
                    <Textarea
                      id="content"
                      name="content"
                      rows={8}
                      value={formData.content}
                      onChange={handleInputChange}
                      className={cn(
                        "min-h-[200px] resize-y",
                        validationErrors.content && "border-destructive"
                      )}
                      placeholder="Write your news content here..."
                    />
                    {validationErrors.content && (
                      <p className="mt-1 text-sm text-destructive">{validationErrors.content}</p>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  onClick={handleSubmit}
                  disabled={isFormSubmitting || uploadingImage}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {isFormSubmitting || uploadingImage ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {uploadingImage ? 'Uploading Image...' : currentNewsId ? 'Saving...' : 'Creating...'}
                    </>
                  ) : (
                    currentNewsId ? 'Save Changes' : 'Create News'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AdminLayout>
    </>
  );
};

export default NewsManagement; 