import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import Head from 'next/head';
import { getAllMembers, deleteMember, createMember, updateMember, uploadMemberImage, MemberDto, MemberCreateDto, MemberUpdateDto, getMemberById } from '@/pages/api/member';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MemberFormDialog from '@/components/dialog/member/MemberFormDialog';
import { FiPlus, FiSearch, FiEdit, FiTrash2 } from 'react-icons/fi';

const MembersManagement: React.FC = () => {
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [memberType, setMemberType] = useState<string>('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  
  // Dialog states
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [currentMember, setCurrentMember] = useState<MemberDto | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      setApiError(null);
      const response = await getAllMembers(memberType, keyword);
      
      // Handle the new response structure where members are grouped by year
      if (response.data.data) {
        // Flatten the members from all years into a single array and ensure correct typing
        const allMembers = Object.values(response.data.data).flat() as MemberDto[];
        setMembers(allMembers);
      } else {
        setMembers([]);
      }
    } catch (err) {
      setError('Failed to fetch members. Please try again later.');
      console.error('Error fetching members:', err);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMembers();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this member?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      await deleteMember(id);
      fetchMembers(); // Refresh the list
    } catch (err) {
      alert('Failed to delete member. Please try again.');
      console.error('Error deleting member:', err);
    } finally {
      setDeleteLoading(null);
    }
  };

  const openCreateDialog = () => {
    setCurrentMember(undefined);
    setApiError(null);
    setIsFormDialogOpen(true);
  };

  const openEditDialog = async (member: MemberDto) => {
    try {
      // Fetch fresh member data to ensure we have the latest information
      const freshMemberData = await getMemberById(member.id);
      const updatedMember = freshMemberData.data.data || member;
      
      // Map the response to match the expected structure
      const mappedMember: MemberDto = {
        ...updatedMember,
        alumnusDetails: updatedMember.alumnus || null,
        facultyDetails: updatedMember.faculty || null,
        studentDetails: updatedMember.student || null
      };
      
      setCurrentMember(mappedMember);
      setApiError(null);
      setIsFormDialogOpen(true);
    } catch (error) {
      console.error("Error fetching member data:", error);
      // Fallback to using the existing member data
      setCurrentMember(member);
      setApiError(null);
      setIsFormDialogOpen(true);
    }
  };

  const handleFormDialogChange = (open: boolean) => {
    if (!open) {
      setApiError(null);
    }
    setIsFormDialogOpen(open);
  };

  const handleFormSubmit = async (data: MemberCreateDto | MemberUpdateDto, imageFile?: File | null) => {
    try {
      setApiError(null);
      setIsSubmitting(true);
      
      if (currentMember) {
        // Update existing member
        try {
          // Preserve the existing profile image URL if no new image is selected
          const updateData = {
            ...data,
            profileImageUrl: data.profileImageUrl === '' 
              ? '' // If explicitly set to empty, keep it empty (image removal)
              : (!imageFile && (currentMember.profileImageUrl || currentMember.imageUrl) && data.profileImageUrl !== '')
                ? (currentMember.profileImageUrl || currentMember.imageUrl) 
                : data.profileImageUrl
          };

          const response = await updateMember(currentMember.id, updateData);
          if (!response.isSuccess) {
            setApiError(response.message || 'Failed to update member');
            return;
          }
          
          // Upload image if provided
          if (imageFile) {
            setUploadingImage(true);
            try {
              await uploadMemberImage(currentMember.id, imageFile);
              
              // Show success message
              setSuccessMessage(`Member ${data.fullName || currentMember.name} has been updated with a new profile image`);
            } catch (error) {
              console.error('Error uploading image:', error);
              alert('Member was updated but image upload failed. Please try again.');
            } finally {
              setUploadingImage(false);
            }
          } else {
            // Check if the image was removed (profileImageUrl explicitly set to empty)
            if (data.profileImageUrl === '') {
              setSuccessMessage(`Member ${data.fullName || currentMember.name} has been updated and profile image removed`);
            } else {
              // Regular update without image change
              setSuccessMessage(`Member ${data.fullName || currentMember.name} has been updated successfully`);
            }
          }
        } catch (error) {
          const message = (error as any)?.response?.data?.message;
          if (message) {
            setApiError(message);
          } else {
            setApiError('Failed to update member. Please try again.');
          }
          return;
        }
      } else {
        // Create new member
        try {
          const response = await createMember(data as MemberCreateDto);
          if (!response || typeof response !== 'string') {
            // Check if there's an error response
            if (response && !response.isSuccess) {
              setApiError(response.message || 'Failed to create member');
              return;
            }
            setApiError('Failed to create member. Invalid response from server.');
            return;
          }

          const memberId = response;
          
          // Upload image if provided
          if (imageFile && memberId) {
            setUploadingImage(true);
            try {
              await uploadMemberImage(memberId, imageFile);
              
              // Show success message
              setSuccessMessage(`Member ${data.fullName} has been created with a profile image`);
            } catch (error) {
              console.error('Error uploading image:', error);
              alert('Member was created but image upload failed. You can edit the member to try uploading again.');
            } finally {
              setUploadingImage(false);
            }
          } else {
            // Show success message for creation without image
            setSuccessMessage(`Member ${data.fullName} has been created successfully`);
          }
        } catch (error) {
          const message = (error as any)?.response?.data?.message;
          if (message) {
            setApiError(message);
          } else {
            setApiError('Failed to create member. Please try again.');
          }
          return;
        }
      }
      
      // Refresh members list
      await fetchMembers();
      
      // Close the form dialog
      handleFormDialogChange(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (err) {
      console.error('Error saving member:', err);
      const message = (err as any)?.response?.data?.message;
      if (message) {
        setApiError(message);
      } else {
        setApiError('Failed to save member. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Members Management - Admin</title>
      </Head>
      <AdminLayout>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Members Management</h1>
              <p className="text-muted-foreground mt-1">Create, update and manage lab members</p>
            </div>
            <div className="flex items-center">
              <Button onClick={openCreateDialog} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <FiPlus className="mr-2 h-4 w-4" />
                Add Member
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
                      placeholder="Search by name or email"
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="memberType" className="block text-sm font-medium mb-1">Member Type</label>
                  <div className="relative">
                    <select
                      id="memberType"
                      value={memberType}
                      onChange={(e) => setMemberType(e.target.value)}
                      className="pl-3 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">All Types</option>
                      <option value="Faculty">Faculty</option>
                      <option value="Student">Student</option>
                      <option value="Alumni">Alumni</option>
                      <option value="Other">Other</option>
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

          {apiError && (
            <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 rounded-lg">
              {apiError}
            </div>
          )}

          {/* Members table */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
            <div className="p-0">
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : members.length === 0 ? (
                <div className="text-center p-8 text-muted-foreground">
                  <div className="text-lg">No members found</div>
                  <p className="mt-1">Try adjusting your search criteria or add a new member</p>
                </div>
              ) : (
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {members.map((member) => (
                    <div key={member.id} className="rounded-lg border bg-card shadow-sm overflow-hidden flex flex-col">
                      {/* Card Header with Image */}
                      <div className="p-6 pb-4 bg-muted/30 border-b flex flex-col sm:flex-row gap-4 items-center">
                        {member.profileImageUrl || member.imageUrl ? (
                          <div className="h-24 w-24 relative rounded-full overflow-hidden bg-primary/10 flex-shrink-0">
                            <Image
                              src={(member.profileImageUrl || member.imageUrl)!}
                              alt={member.fullName ?? 'Member'}
                              width={96}
                              height={96}
                              className="object-cover w-full h-full"
                              unoptimized={true}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = `https://placehold.co/300x225?text=${encodeURIComponent((member.fullName ?? '').trim())}`;
                              }}
                            />
                          </div>
                        ) : (
                          <div className="h-24 w-24 rounded-full bg-primary/10 text-primary flex items-center justify-center text-4xl font-medium flex-shrink-0">
                            {(member.name || member.fullName)?.charAt(0).toUpperCase() || 'M'}
                          </div>
                        )}
                        <div className="text-center sm:text-left flex-1">
                          <h3 className="text-xl font-semibold mb-1">{member.name || member.fullName}</h3>
                          <p className="text-muted-foreground">{member.title}</p>
                          <div className="mt-2">
                            <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 bg-primary/10 text-primary">
                              {member.memberType}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Card Content */}
                      <div className="p-6 flex-1 flex flex-col">
                        {/* Contact Info */}
                        <div className="mb-4">
                          <h4 className="text-sm font-medium mb-2 text-muted-foreground">Contact Information</h4>
                          {member.email && (
                            <div className="flex items-center gap-2 text-sm mb-1">
                              <span className="font-medium">Email:</span> {member.email}
                            </div>
                          )}
                          {member.facultyDetails?.phone && (
                            <div className="flex items-center gap-2 text-sm mb-1">
                              <span className="font-medium">Phone:</span> {member.facultyDetails.phone}
                            </div>
                          )}
                          {member.facultyDetails?.fax && (
                            <div className="flex items-center gap-2 text-sm mb-1">
                              <span className="font-medium">Fax:</span> {member.facultyDetails.fax}
                            </div>
                          )}
                        </div>
                        
                        {/* Research Interests */}
                        {member.researchInterests && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Research Interests</h4>
                            <p className="text-sm">{member.researchInterests}</p>
                          </div>
                        )}
                        
                        {/* Type-specific Details */}
                        {member.memberType === 'Student' && member.studentDetails && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Student Details</h4>
                            <div className="text-sm space-y-1">
                              <div><span className="font-medium">Type:</span> {member.studentDetails.studentType}</div>
                              {member.studentDetails.education && <div><span className="font-medium">Education:</span> {member.studentDetails.education}</div>}
                              {member.studentDetails.currentUniversity && <div><span className="font-medium">University:</span> {member.studentDetails.currentUniversity}</div>}
                              {member.studentDetails.department && <div><span className="font-medium">Department:</span> {member.studentDetails.department}</div>}
                            </div>
                          </div>
                        )}
                        
                        {member.memberType === 'Faculty' && member.facultyDetails && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Faculty Details</h4>
                            <div className="text-sm space-y-1">
                              {member.facultyDetails.title && <div><span className="font-medium">Title:</span> {member.facultyDetails.title}</div>}
                              {member.facultyDetails.department && <div><span className="font-medium">Department:</span> {member.facultyDetails.department}</div>}
                              {member.facultyDetails.university && <div><span className="font-medium">University:</span> {member.facultyDetails.university}</div>}
                              {member.facultyDetails.address && <div><span className="font-medium">Address:</span> {member.facultyDetails.address}</div>}
                              {member.facultyDetails.scholarProfileUrl && <div><span className="font-medium">Scholar Profile:</span> {member.facultyDetails.scholarProfileUrl}</div>}
                            </div>
                          </div>
                        )}
                        
                        {member.memberType === 'Alumni' && member.alumnusDetails && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Alumni Details</h4>
                            <div className="text-sm space-y-1">
                              {member.alumnusDetails.graduationType && <div><span className="font-medium">Graduation Type:</span> {member.alumnusDetails.graduationType}</div>}
                              {member.alumnusDetails.education && <div><span className="font-medium">Education:</span> {member.alumnusDetails.education}</div>}
                              {member.alumnusDetails.currentAffiliation && <div><span className="font-medium">Current Affiliation:</span> {member.alumnusDetails.currentAffiliation}</div>}
                            </div>
                          </div>
                        )}
                        
                        {/* Meta Information */}
                        <div className="text-xs text-muted-foreground mt-auto pt-4 border-t">
                          <div>Created: {new Date(member.createdAt).toLocaleDateString()}</div>
                          {member.updatedAt && <div>Updated: {new Date(member.updatedAt).toLocaleDateString()}</div>}
                        </div>
                      </div>
                      
                      {/* Card Actions */}
                      <div className="p-4 bg-muted/20 border-t flex justify-end space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openEditDialog(member)}
                          className="h-8 gap-1"
                        >
                          <FiEdit className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDelete(member.id)}
                          className="h-8 gap-1 text-destructive border-destructive/20 hover:bg-destructive/10"
                          disabled={deleteLoading === member.id}
                        >
                          {deleteLoading === member.id ? (
                            <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-destructive"></div>
                          ) : (
                            <FiTrash2 className="h-3.5 w-3.5" />
                          )}
                          <span>{deleteLoading === member.id ? 'Deleting...' : 'Delete'}</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Member Form Dialog */}
          <MemberFormDialog
            open={isFormDialogOpen}
            onOpenChange={handleFormDialogChange}
            onSubmit={handleFormSubmit}
            member={currentMember}
            isSubmitting={isSubmitting || uploadingImage}
            apiError={apiError}
          />
        </div>
      </AdminLayout>
    </>
  );
};

export default MembersManagement; 