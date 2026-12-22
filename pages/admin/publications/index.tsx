import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import Head from 'next/head';
import { getAllPublications, deletePublication, PublicationDto, createPublication, updatePublication } from '@/pages/api/publication';
import { format } from 'date-fns';
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiCalendar, FiBookOpen, FiUsers } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { getAllPublicationTypes, PublicationTypeDto } from '@/pages/api/publication-type';
import { getAllMembers } from '@/pages/api/member';
import debounce from 'lodash/debounce';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const PublicationsManagement = () => {
  const [publications, setPublications] = useState<PublicationDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [publicationType, setPublicationType] = useState<string>('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [publicationTypes, setPublicationTypes] = useState<PublicationTypeDto[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPublicationId, setCurrentPublicationId] = useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [members, setMembers] = useState<Array<{ id: string; fullName: string; email: string }>>([]);
  const [selectedMembers, setSelectedMembers] = useState<Array<{ id: string; fullName: string; email: string }>>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;
  
  const [formData, setFormData] = useState({
    code: '',
    doi: '',
    title: '',
    authors: '',
    conference: '',
    conferenceFullName: '',
    conferenceYear: new Date().getFullYear(),
    publicationTypeId: '',
    publishedDate: '',
    abstract: '',
    paperUrl: '',
    codeUrl: '',
    newsId: null as string | null,
    authorDetails: [] as {
      memberId: string;
      authorOrder: number;
      isCorrespondingAuthor: boolean;
      isEqualContribution: boolean;
    }[],
    keywords: [] as string[]
  });

  // Add new state for search input
  const [searchValue, setSearchValue] = useState('');

  // Add new state for keywords input
  const [keywordsInput, setKeywordsInput] = useState('');

  // Add year filter state


  // Fetch all years ONCE on mount (unfiltered)
  

  const fetchPublications = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllPublications(keyword);
      if (response.isSuccess) {
        // Response data is now grouped by year and publication type
        const allPublications: PublicationDto[] = [];
        // Flatten the grouped data
        response.data.forEach((yearGroup: any) => {
          // Each yearGroup has a key (year) and value (object with publication types)
          const yearPublications = yearGroup.value;
          // Iterate through each publication type in the year
          Object.entries(yearPublications).forEach(([typeName, publications]) => {
            if (Array.isArray(publications)) {
              // Add each publication to our flattened array
              publications.forEach(pub => {
                allPublications.push({
                  ...pub,
                  publicationTypeName: typeName // Ensure we have the type name
                } as PublicationDto);
              });
            }
          });
        });
        const filteredPublications = publicationType
          ? allPublications.filter(pub =>
              pub.publicationTypeName === publicationType
            )
          : allPublications;
        setPublications(filteredPublications);
      } else {
        setError(response.responseFailed || 'Failed to fetch publications');
        setPublications([]);
      }
    } catch (err) {
      setError('Failed to fetch publications. Please try again later.' + err);
      setPublications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicationTypes = async () => {
    try {
      const response = await getAllPublicationTypes();
      if (response && response.data) {
        setPublicationTypes(response.data);
      }
    } catch (err) {
      console.error('Error fetching publication types:', err);
    }
  };

  useEffect(() => {
    fetchPublications();
    fetchPublicationTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPublications();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this publication?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      const response = await deletePublication(id);
      
      if (response.isSuccess) {
        setSuccessMessage('Publication deleted successfully');
        fetchPublications(); // Refresh the list
      } else {
        alert(response.responseFailed || 'Failed to delete publication');
        console.error('Error deleting publication:', response.responseFailed);
      }
    } catch (err) {
      alert('Failed to delete publication. Please try again.');
      console.error('Error deleting publication:', err);
    } finally {
      setDeleteLoading(null);
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      doi: '',
      title: '',
      authors: '',
      conference: '',
      conferenceFullName: '',
      conferenceYear: new Date().getFullYear(),
      publicationTypeId: '',
      publishedDate: '',
      abstract: '',
      paperUrl: '',
      codeUrl: '',
      newsId: null,
      authorDetails: [],
      keywords: []
    });
    setKeywordsInput('');
    setCurrentPublicationId(null);
    setValidationErrors({});
    setSelectedMembers([]);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = async (publication: PublicationDto) => {
    try {
      // Fetch all members first
      const membersResponse = await getAllMembers();
      const members = membersResponse.data?.data || [];
      
      // Match authorDetails with members
      const matchedMembers = publication.authorDetails
        .map(authorDetail => {
          const member = members.find((m: any) => m.id === authorDetail.memberId);
          return member ? {
            id: member.id,
            fullName: member.fullName,
            email: member.email
          } : null;
        })
        .filter((member): member is { id: string; fullName: string; email: string } => member !== null);

      setSelectedMembers(matchedMembers);
    } catch (err) {
      console.error('Error fetching members:', err);
    }

    setFormData({
      code: publication.code || '',
      doi: publication.doi || '',
      title: publication.title,
      authors: publication.authors,
      conference: publication.conference || '',
      conferenceFullName: publication.conferenceFullName || '',
      conferenceYear: publication.conferenceYear || new Date().getFullYear(),
      publicationTypeId: publication.publicationTypeId || '',
      publishedDate: publication.publishedDate ? format(new Date(publication.publishedDate), 'yyyy-MM-dd') : '',
      abstract: publication.abstract || '',
      paperUrl: publication.paperUrl || '',
      codeUrl: publication.codeUrl || '',
      newsId: publication.newsId || null,
      authorDetails: publication.authorDetails || [],
      keywords: publication.keywords || []
    });
    setKeywordsInput(''); // Reset keywords input
    setCurrentPublicationId(publication.id);
    setIsDialogOpen(true);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.code.trim()) {
      errors.code = 'Code is required';
    }
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    
    if (!formData.authors.trim()) {
      errors.authors = 'Authors are required';
    }
    
    if (!formData.conference.trim()) {
      errors.conference = 'Conference is required';
    }
    
    if (!formData.conferenceFullName.trim()) {
      errors.conferenceFullName = 'Conference full name is required';
    }
    
    if (!formData.publicationTypeId) {
      errors.publicationTypeId = 'Publication type is required';
    }
    
    if (!formData.publishedDate) {
      errors.publishedDate = 'Publication date is required';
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

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsFormSubmitting(true);
      
      const submitData = {
        code: formData.code,
        doi: formData.doi || undefined,
        title: formData.title,
        authors: formData.authors,
        conference: formData.conference,
        conferenceFullName: formData.conferenceFullName,
        conferenceYear: Number(formData.conferenceYear),
        publicationTypeId: formData.publicationTypeId,
        publishedDate: formData.publishedDate,
        abstract: formData.abstract || '',
        paperUrl: formData.paperUrl || '',
        codeUrl: formData.codeUrl || '',
        newsId: formData.newsId || null,
        authorDetails: formData.authorDetails,
        keywords: [...new Set(formData.keywords)] // Ensure no duplicates in keywords
      };
      
      if (currentPublicationId) {
        // Update existing publication
        const updateResponse = await updatePublication(currentPublicationId, submitData);
        
        if (updateResponse.isSuccess) {
          setSuccessMessage(`Publication "${formData.title}" has been updated successfully`);
          fetchPublications();
          setIsDialogOpen(false);
          resetForm();
        } else {
          alert(updateResponse.responseFailed || 'Failed to update publication');
        }
      } else {
        // Create new publication
        const createResponse = await createPublication(submitData);
        
        if (createResponse.isSuccess) {
          setSuccessMessage(`Publication "${formData.title}" has been created successfully`);
          fetchPublications();
          setIsDialogOpen(false);
          resetForm();
          setCurrentStep(1);
        } else {
          alert(createResponse.responseFailed || 'Failed to create publication');
        }
      }
    } catch (err) {
      console.error('Error saving publication:', err);
      alert('Failed to save publication. Please try again.');
    } finally {
      setIsFormSubmitting(false);
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    }
  };

  // Debounced member search function
  const debouncedSearchMembers = useCallback(
    debounce(async (keyword: string) => {
      if (!keyword.trim()) {
        setMembers([]);
        return;
      }

      try {
        const response = await getAllMembers(undefined, keyword);
        setMembers(response.data.data);
      } catch (error) {
        console.error('Error searching members:', error);
      }
    }, 300),
    []
  );

  // Handle member search input change
  const handleMemberSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    debouncedSearchMembers(value);
  };

  // Handle member selection
  const handleMemberSelect = (member: { id: string; fullName: string; email: string }) => {
    if (!selectedMembers.find(m => m.id === member.id)) {
      const updatedSelectedMembers = [...selectedMembers, member];
      setSelectedMembers(updatedSelectedMembers);
      setFormData(prev => ({
        ...prev,
        authors: updatedSelectedMembers.map(m => m.fullName).join(', '),
        authorDetails: updatedSelectedMembers.map((m, index) => ({
          memberId: m.id,
          authorOrder: index + 1,
          isCorrespondingAuthor: index === 0,
          isEqualContribution: true
        }))
      }));
    }
    // Clear the search input and results
    setSearchValue('');
    setMembers([]);
  };

  // Handle member removal
  const handleMemberRemove = (memberId: string) => {
    const updatedMembers = selectedMembers.filter(m => m.id !== memberId);
    setSelectedMembers(updatedMembers);
    setFormData(prev => ({
      ...prev,
      authors: updatedMembers.map(m => m.fullName).join(', '),
      authorDetails: updatedMembers.map((m, index) => ({
        memberId: m.id,
        authorOrder: index + 1,
        isCorrespondingAuthor: index === 0,
        isEqualContribution: true
      }))
    }));
  };

  // Add SortableMember component
  const SortableMember = ({ member, onRemove }: { member: any; onRemove: (id: string) => void }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
    } = useSortable({ id: member.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-sm"
        {...attributes}
      >
        {/* Drag handle */}
        <span
          {...listeners}
          className="cursor-move select-none"
          style={{ marginRight: 4 }}
          title="Drag to reorder"
        >
          ☰
        </span>
        <span>{member.fullName}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(member.id);
          }}
          className="hover:text-destructive ml-1"
        >
          ×
        </button>
      </div>
    );
  };

  // Add handleDragEnd function
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setSelectedMembers((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        
        // Update formData with new order
        setFormData(prev => ({
          ...prev,
          authors: newItems.map(m => m.fullName).join(', '),
          authorDetails: newItems.map((m, index) => ({
            memberId: m.id,
            authorOrder: index + 1,
            isCorrespondingAuthor: index === 0,
            isEqualContribution: true
          }))
        }));
        
        return newItems;
      });
    }
  };

  // Add sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <>
      <Head>
        <title>Publications Management - Admin</title>
      </Head>
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Publications Management</h1>
              <p className="text-muted-foreground mt-1">Create, update and manage research publications</p>
            </div>
            <div className="flex items-center">
              <Button onClick={openCreateDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <FiPlus className="mr-2 h-4 w-4" />
                Add Publication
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
                      placeholder="Search by title, author, keyword"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="publicationType" className="block text-sm font-medium mb-1">Publication Type</label>
                  <div className="relative">
                    <FiBookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <select
                      id="publicationType"
                      value={publicationType}
                      onChange={(e) => setPublicationType(e.target.value)}
                      className="pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">All Types</option>
                      {publicationTypes.map(type => (
                        <option key={type.id} value={type.typeName}>{type.typeName}</option>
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

          {/* Publications table */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="p-0">
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : publications.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <div className="text-lg">No publications found</div>
                  <p className="mt-1">Try adjusting your search criteria or add a new publication</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b transition-colors hover:bg-muted/50">
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Title</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Authors</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Publication Date</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Type</th>
                        <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {publications.map((publication) => (
                        <tr key={publication.id} className="border-b transition-colors hover:bg-muted/50">
                          <td className="p-4 align-middle">
                            <div className="font-medium">{publication.title}</div>
                            {publication.conference && (
                              <div className="text-sm text-muted-foreground mt-1">
                                {publication.conference}
                              </div>
                            )}
                          </td>
                          <td className="p-4 align-middle">
                            <div className="text-sm text-muted-foreground">
                              {publication.authors}
                            </div>
                          </td>
                          <td className="p-4 align-middle whitespace-nowrap">
                            <div className="text-sm flex items-center gap-1">
                              <FiCalendar className="h-3 w-3 text-muted-foreground" />
                              {publication.publishedDate ? format(new Date(publication.publishedDate), 'dd MMM yyyy') : 'N/A'}
                            </div>
                          </td>
                          <td className="p-4 align-middle whitespace-nowrap">
                            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-primary/10 text-primary">
                              {publicationTypes.find(t => t.id === publication.publicationTypeId)?.typeName || "Unknown"}
                            </span>
                          </td>
                          <td className="p-4 align-middle text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => openEditDialog(publication)}
                                className="h-8 gap-1"
                              >
                                <FiEdit className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                variant="outline" 
                                size="sm"
                                onClick={() => handleDelete(publication.id)}
                                className="h-8 gap-1 text-destructive border-destructive/20 hover:bg-destructive/10"
                                disabled={deleteLoading === publication.id}
                              >
                                {deleteLoading === publication.id ? (
                                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-destructive"></div>
                                ) : (
                                  <FiTrash2 className="h-3.5 w-3.5" />
                                )}
                                <span>{deleteLoading === publication.id ? 'Deleting...' : 'Delete'}</span>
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

          {/* Publication Create/Edit Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle className="text-2xl">{currentPublicationId ? 'Edit Publication' : 'Create Publication'}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                {/* Step indicator */}
                <div className="flex items-center justify-between mb-4">
                  {[1, 2, 3].map((step) => (
                    <div key={step} className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          currentStep >= step
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {step}
                      </div>
                      {step < 3 && (
                        <div
                          className={`w-16 h-1 mx-2 ${
                            currentStep > step ? 'bg-primary' : 'bg-muted'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <div className="grid gap-4">
                    <div>
                      <label htmlFor="code" className="block text-sm font-medium mb-2">
                        Code <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="code"
                        name="code"
                        value={formData.code}
                        onChange={handleInputChange}
                        className={validationErrors.code ? "border-destructive" : ""}
                      />
                      {validationErrors.code && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.code}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="title" className="block text-sm font-medium mb-2">
                        Title <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        className={validationErrors.title ? "border-destructive" : ""}
                      />
                      {validationErrors.title && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.title}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="abstract" className="block text-sm font-medium mb-2">
                        Abstract <span className="text-destructive">*</span>
                      </label>
                      <Textarea
                        id="abstract"
                        name="abstract"
                        rows={4}
                        value={formData.abstract}
                        onChange={handleInputChange}
                        className={`min-h-[120px] resize-y ${validationErrors.abstract ? "border-destructive" : ""}`}
                        placeholder="Publication abstract"
                      />
                      {validationErrors.abstract && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.abstract}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="keywords" className="block text-sm font-medium mb-2">
                        Keywords <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="keywords"
                        name="keywords"
                        value={keywordsInput}
                        onChange={(e) => {
                          setKeywordsInput(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const newKeywords = keywordsInput.split(',').map(k => k.trim()).filter(k => k);
                            setFormData(prev => ({ 
                              ...prev, 
                              keywords: [...new Set([...prev.keywords, ...newKeywords])] 
                            }));
                            setKeywordsInput('');
                          }
                        }}
                        onBlur={() => {
                          if (keywordsInput.trim()) {
                            const newKeywords = keywordsInput.split(',').map(k => k.trim()).filter(k => k);
                            setFormData(prev => ({ 
                              ...prev, 
                              keywords: [...new Set([...prev.keywords, ...newKeywords])] 
                            }));
                            setKeywordsInput('');
                          }
                        }}
                        placeholder="Enter keywords and press Enter"
                        className={validationErrors.keywords ? "border-destructive" : ""}
                      />
                      {validationErrors.keywords && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.keywords}</p>
                      )}
                      
                      {/* Display selected keywords */}
                      {formData.keywords.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {formData.keywords.map((keyword, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-sm"
                            >
                              <span>{keyword}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newKeywords = formData.keywords.filter((_, i) => i !== index);
                                  setFormData(prev => ({ ...prev, keywords: newKeywords }));
                                }}
                                className="hover:text-destructive ml-1"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Authors and Publication Type */}
                {currentStep === 2 && (
                  <div className="grid gap-4">
                    <div>
                      <label htmlFor="authors" className="block text-sm font-medium mb-2">
                        Authors <span className="text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <FiUsers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="authors"
                          name="authors"
                          value={searchValue}
                          onChange={handleMemberSearchChange}
                          className={`pl-9 ${validationErrors.authors ? "border-destructive" : ""}`}
                          placeholder="Search and select authors"
                        />
                      </div>
                      {validationErrors.authors && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.authors}</p>
                      )}
                      
                      {/* Selected members */}
                      {selectedMembers.length > 0 && (
                        <div className="mt-2">
                          <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                          >
                            <SortableContext
                              items={selectedMembers.map(m => m.id)}
                              strategy={verticalListSortingStrategy}
                            >
                              <div className="flex flex-wrap gap-2">
                                {selectedMembers.map(member => (
                                  <SortableMember
                                    key={member.id}
                                    member={member}
                                    onRemove={handleMemberRemove}
                                  />
                                ))}
                              </div>
                            </SortableContext>
                          </DndContext>
                        </div>
                      )}

                      {/* Member search results */}
                      {members.length > 0 && (
                        <div className="mt-2 border rounded-md shadow-sm">
                          <ul className="max-h-48 overflow-y-auto">
                            {members.map(member => (
                              <li
                                key={member.id}
                                className="px-3 py-2 hover:bg-muted cursor-pointer"
                                onClick={() => handleMemberSelect(member)}
                              >
                                <div className="font-medium">{member.fullName}</div>
                                <div className="text-sm text-muted-foreground">{member.email}</div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="publicationTypeId" className="block text-sm font-medium mb-2">
                        Publication Type <span className="text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <FiBookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <select
                          id="publicationTypeId"
                          name="publicationTypeId"
                          value={formData.publicationTypeId}
                          onChange={handleInputChange}
                          className={`pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                            validationErrors.publicationTypeId ? "border-destructive" : ""
                          }`}
                        >
                          <option value="">Select Type</option>
                          {publicationTypes.map(type => (
                            <option key={type.id} value={type.id}>{type.typeName}</option>
                          ))}
                        </select>
                      </div>
                      {validationErrors.publicationTypeId && (
                        <p className="mt-1 text-sm text-destructive">{validationErrors.publicationTypeId}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Conference and URLs */}
                {currentStep === 3 && (
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="conference" className="block text-sm font-medium mb-2">
                          Conference <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="conference"
                          name="conference"
                          value={formData.conference}
                          onChange={handleInputChange}
                          className={validationErrors.conference ? "border-destructive" : ""}
                        />
                        {validationErrors.conference && (
                          <p className="mt-1 text-sm text-destructive">{validationErrors.conference}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="conferenceFullName" className="block text-sm font-medium mb-2">
                          Conference Full Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="conferenceFullName"
                          name="conferenceFullName"
                          value={formData.conferenceFullName}
                          onChange={handleInputChange}
                          className={validationErrors.conferenceFullName ? "border-destructive" : ""}
                        />
                        {validationErrors.conferenceFullName && (
                          <p className="mt-1 text-sm text-destructive">{validationErrors.conferenceFullName}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="conferenceYear" className="block text-sm font-medium mb-2">
                          Conference Year <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="conferenceYear"
                          name="conferenceYear"
                          type="number"
                          value={formData.conferenceYear}
                          onChange={handleInputChange}
                          className={validationErrors.conferenceYear ? "border-destructive" : ""}
                        />
                        {validationErrors.conferenceYear && (
                          <p className="mt-1 text-sm text-destructive">{validationErrors.conferenceYear}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="publishedDate" className="block text-sm font-medium mb-2">
                          Publication Date <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                          <Input
                            id="publishedDate"
                            name="publishedDate"
                            type="date"
                            value={formData.publishedDate}
                            onChange={handleInputChange}
                            className={`pl-9 ${validationErrors.publishedDate ? "border-destructive" : ""}`}
                          />
                        </div>
                        {validationErrors.publishedDate && (
                          <p className="mt-1 text-sm text-destructive">{validationErrors.publishedDate}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="doi" className="block text-sm font-medium mb-2">
                        DOI (Optional)
                      </label>
                      <Input
                        id="doi"
                        name="doi"
                        value={formData.doi}
                        onChange={handleInputChange}
                        placeholder="e.g. 10.1109/CVPRW59228.2023.00571"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="paperUrl" className="block text-sm font-medium mb-2">
                          Paper URL
                        </label>
                        <Input
                          id="paperUrl"
                          name="paperUrl"
                          value={formData.paperUrl}
                          onChange={handleInputChange}
                          placeholder="URL to the paper"
                        />
                      </div>
                      <div>
                        <label htmlFor="codeUrl" className="block text-sm font-medium mb-2">
                          Code URL
                        </label>
                        <Input
                          id="codeUrl"
                          name="codeUrl"
                          value={formData.codeUrl}
                          onChange={handleInputChange}
                          placeholder="URL to the code repository"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="newsId" className="block text-sm font-medium mb-2">
                        News ID (Optional)
                      </label>
                      <Input
                        id="newsId"
                        name="newsId"
                        value={formData.newsId || ''}
                        onChange={(e) => {
                          const value = e.target.value.trim();
                          // Only set if it's a valid GUID format
                          if (!value || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
                            setFormData(prev => ({
                              ...prev,
                              newsId: value ? value : null
                            }));
                          }
                        }}
                        placeholder="Enter News ID (GUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)"
                      />
                      <p className="mt-1 text-sm text-muted-foreground">
                        Leave empty if no news ID is available. Must be in GUID format if provided.
                      </p>
                    </div>
                  </div>
                )}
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
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentStep(prev => prev - 1)}
                  >
                    Previous
                  </Button>
                )}
                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    Next
                  </Button>
                ) : (
                  <Button 
                    type="button"
                    onClick={handleSubmit}
                    disabled={isFormSubmitting}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {isFormSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {currentPublicationId ? 'Saving...' : 'Creating...'}
                      </>
                    ) : (
                      currentPublicationId ? 'Save Changes' : 'Create Publication'
                    )}
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </AdminLayout>
    </>
  );
};

export default PublicationsManagement; 