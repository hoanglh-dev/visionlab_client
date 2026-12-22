import React, { useState, useEffect, useRef } from 'react';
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
import { FiUser, FiMail, FiBookmark, FiBook, FiMapPin, FiPhone, FiGlobe, FiBriefcase, FiFileText, FiAward, FiImage, FiX, FiCalendar } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { 
  MemberCreateDto, 
  MemberDto, 
  MemberUpdateDto,
  StudentCreateDto,
  FacultyCreateDto,
  AlumnusCreateDto,
  deleteMemberImage 
} from '@/pages/api/member';

interface MemberFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: MemberCreateDto | MemberUpdateDto, imageFile?: File | null) => Promise<void>;
  member?: MemberDto;
  isSubmitting: boolean;
  apiError?: string | null;
}

const MemberFormDialog: React.FC<MemberFormDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
  member,
  isSubmitting,
  apiError
}) => {
  const isEditMode = !!member;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<MemberCreateDto | MemberUpdateDto>({
    fullName: '',
    email: '',
    researchInterests: '',
    memberType: ''
  });

  // Image state
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  // Type-specific form data
  const [studentDetails, setStudentDetails] = useState<StudentCreateDto>({
    studentType: 'Ph.D. Courses',
    education: '',
    currentUniversity: '',
    department: ''
  });

  const [facultyDetails, setFacultyDetails] = useState<FacultyCreateDto>({
    title: '',
    department: '',
    university: '',
    address: '',
    phone: '',
    fax: '',
    scholarProfileUrl: ''
  });

  const [alumnusDetails, setAlumnusDetails] = useState<AlumnusCreateDto>({
    graduationType: '',
    graduationDate: '',
    education: '',
    currentAffiliation: ''
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Reset form when dialog opens or member changes
  useEffect(() => {
    // Reset form data completely when dialog is closed
    if (!open) {
      setFormData({
        fullName: '',
        email: '',
        researchInterests: '',
        memberType: '',
        profileImageUrl: ''
      });
      setSelectedImage(null);
      setPreviewUrl(null);
      setImageError(null);
      setStudentDetails({
        studentType: 'Ph.D. Courses',
        education: '',
        currentUniversity: '',
        department: ''
      });
      setFacultyDetails({
        title: '',
        department: '',
        university: '',
        address: '',
        phone: '',
        fax: '',
        scholarProfileUrl: ''
      });
      setAlumnusDetails({
        graduationType: '',
        graduationDate: '',
        education: '',
        currentAffiliation: ''
      });
      setValidationErrors({});
      return;
    }
    
    if (open) {
      if (member) {
        // Edit mode - populate form with member data
        setFormData({
          fullName: member.fullName || member.name || '',
          email: member.email || '',
          researchInterests: member.researchInterests || member.bio || '',
          memberType: member.memberType || '',
          profileImageUrl: member.profileImageUrl || member.imageUrl || '',
        });

        // Map member type specific details
        if (member.memberType === 'Faculty' && member.facultyDetails) {
          setFacultyDetails({
            title: member.facultyDetails.title || member.title || '',
            department: member.facultyDetails.department || '',
            university: member.facultyDetails.university || '',
            address: member.facultyDetails.address || '',
            phone: member.facultyDetails.phone || member.phone || '',
            fax: member.facultyDetails.fax || '',
            scholarProfileUrl: member.facultyDetails.scholarProfileUrl || member.website || ''
          });
        } else if (member.memberType === 'Student' && member.studentDetails) {
          setStudentDetails({
            studentType: member.studentDetails.studentType || 'Ph.D. Courses',
            education: member.studentDetails.education || '',
            currentUniversity: member.studentDetails.currentUniversity || '',
            department: member.studentDetails.department || ''
          });
        } else if (member.memberType === 'Alumni' && member.alumnusDetails) {
          // Format graduation date to YYYY-MM-DD for input type="date"
          const graduationDate = member.alumnusDetails.graduationDate 
            ? member.alumnusDetails.graduationDate.split('T')[0]  // Just take the date part without timezone conversion
            : '';
          
          setAlumnusDetails({
            graduationType: member.alumnusDetails.graduationType || '',
            graduationDate: graduationDate,
            education: member.alumnusDetails.education || '',
            currentAffiliation: member.alumnusDetails.currentAffiliation || ''
          });
        }
        
        // Set preview image if available
        if (member.profileImageUrl || member.imageUrl) {
          setPreviewUrl(member.profileImageUrl || member.imageUrl || null);
        } else {
          setPreviewUrl(null);
        }
      } else {
        // Create mode - reset form
        setFormData({
          fullName: '',
          email: '',
          researchInterests: '',
          memberType: '',
          profileImageUrl: ''
        });

        // Reset image state
        setSelectedImage(null);
        setPreviewUrl(null);
        setImageError(null);

        // Reset type-specific details
        setStudentDetails({
          studentType: 'Ph.D. Courses',
          education: '',
          currentUniversity: '',
          department: ''
        });
        
        setFacultyDetails({
          title: '',
          department: '',
          university: '',
          address: '',
          phone: '',
          fax: '',
          scholarProfileUrl: ''
        });
        
        setAlumnusDetails({
          graduationType: '',
          graduationDate: '',
          education: '',
          currentAffiliation: ''
        });
      }
      setValidationErrors({});
    }
  }, [open, member]);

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

  const handleStudentDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setStudentDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFacultyDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFacultyDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAlumnusDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setAlumnusDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle image file selection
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

  const handleRemoveImage = async () => {
    if (member?.profileImageUrl || member?.imageUrl) {
      try {
        // Get the image URL
        const imageUrl = (member.profileImageUrl || member.imageUrl)!;
        // Encode the entire URL for the DELETE request
        const encodedUrl = encodeURIComponent(imageUrl);
        await deleteMemberImage(encodedUrl);
      } catch (error) {
        console.error('Error deleting image:', error);
        // Continue with local state update even if server deletion fails
      }
    }
    
    setSelectedImage(null);
    setPreviewUrl(null);
    // Clear the profile image URL in the form data
    setFormData(prev => ({
      ...prev,
      profileImageUrl: ''
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.fullName?.trim()) {
      errors.fullName = 'Name is required';
    }
    
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    
    if (!formData.memberType?.trim()) {
      errors.memberType = 'Member type is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    let completeData = { ...formData };

    if (previewUrl && !selectedImage && member) {
      completeData.profileImageUrl = member.profileImageUrl || member.imageUrl;
    }
    if (!previewUrl && isEditMode) {
      completeData.profileImageUrl = '';
    }

    if (formData.memberType === 'Student') {
      completeData.studentDetails = studentDetails;
    } else if (formData.memberType === 'Faculty') {
      completeData.facultyDetails = facultyDetails;
    } else if (formData.memberType === 'Alumni') {
      completeData.alumnusDetails = alumnusDetails;
    } else if (formData.memberType === 'Other') {
      // Chỉ giữ lại 3 trường cần thiết
      completeData = {
        fullName: formData.fullName,
        email: formData.email,
        researchInterests: formData.researchInterests,
        memberType: 'Other',
        profileImageUrl: completeData.profileImageUrl || ''
      };
    }

    await onSubmit(completeData, selectedImage);
  };

  return (
    <Dialog open={open} onOpenChange={(newOpenState) => {
      // If dialog is being closed, clean up form data
      if (!newOpenState) {
        setFormData({
          fullName: '',
          email: '',
          researchInterests: '',
          memberType: '',
          profileImageUrl: ''
        });
        setSelectedImage(null);
        setPreviewUrl(null);
      }
      onOpenChange(newOpenState);
    }}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEditMode ? 'Edit Member' : 'Add New Member'}
          </DialogTitle>
        </DialogHeader>
        
        {apiError && (
          <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 rounded-lg mt-2">
            {apiError}
          </div>
        )}
        
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-1 gap-4">
            <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
            
            {/* Profile Image */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Profile Image
              </label>
              {imageError && (
                <div className="bg-destructive/15 border border-destructive/30 text-destructive px-4 py-3 mb-3 rounded-lg text-sm">
                  {imageError}
                </div>
              )}
              
              {!previewUrl ? (
                <div 
                  className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <FiImage className="h-8 w-8 text-muted-foreground" />
                  <div className="text-center">
                    <p className="font-medium">Drag and drop an image, or click to browse</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      PNG, JPG, GIF or WebP (max. 5MB)
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="relative rounded-lg overflow-hidden border">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-auto max-h-[200px] object-contain bg-muted/30" 
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2 h-8 w-8 rounded-full"
                    onClick={handleRemoveImage}
                  >
                    <FiX className="h-4 w-4" />
                  </Button>
                  {selectedImage && (
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-background/80 backdrop-blur-sm text-xs truncate">
                      {selectedImage.name} ({Math.round(selectedImage.size / 1024)} KB)
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Name */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium mb-2">
                Full Name <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName || ''}
                  onChange={handleInputChange}
                  className={cn("pl-9", validationErrors.fullName && "border-destructive")}
                  placeholder="Full name"
                />
              </div>
              {validationErrors.fullName && (
                <p className="mt-1 text-sm text-destructive">{validationErrors.fullName}</p>
              )}
            </div>

            {/* Member Type */}
            <div>
              <label htmlFor="memberType" className="block text-sm font-medium mb-2">
                Member Type <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <FiBookmark className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <select
                  id="memberType"
                  name="memberType"
                  value={formData.memberType || ''}
                  onChange={handleInputChange}
                  className={cn(
                    "pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    validationErrors.memberType && "border-destructive"
                  )}
                >
                  <option value="">Select Member Type</option>
                  <option value="Faculty">Faculty</option>
                  <option value="Student">Student</option>
                  <option value="Alumni">Alumni</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {validationErrors.memberType && (
                <p className="mt-1 text-sm text-destructive">{validationErrors.memberType}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email || ''}
                    onChange={handleInputChange}
                    className={cn("pl-9", validationErrors.email && "border-destructive")}
                    placeholder="email@example.com"
                  />
                </div>
                {validationErrors.email && (
                  <p className="mt-1 text-sm text-destructive">{validationErrors.email}</p>
                )}
              </div>
            </div>

            {/* Research Interests */}
            <div>
              <label htmlFor="researchInterests" className="block text-sm font-medium mb-2">
                Research Interests
              </label>
              <Textarea
                id="researchInterests"
                name="researchInterests"
                rows={3}
                value={formData.researchInterests || ''}
                onChange={handleInputChange}
                className="resize-y"
                placeholder="Research interests and areas of focus"
              />
            </div>

            {/* Conditionally render fields based on member type */}
            {formData.memberType === 'Student' && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold border-b pb-2">Student Information</h3>
                
                <div className="grid grid-cols-1 gap-4 mt-4">
                  {/* Student Type */}
                  <div>
                    <label htmlFor="studentType" className="block text-sm font-medium mb-2">
                      Student Type
                    </label>
                    <div className="relative">
                      <FiAward className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <select
                        id="studentType"
                        name="studentType"
                        value={studentDetails.studentType}
                        onChange={handleStudentDetailsChange}
                        className="pl-9 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="PostDoc">PostDoc</option>
                        <option value="Ph.D. Courses">Ph.D. Courses</option>
                        <option value="M.S. Courses">M.S. Courses</option>
                        <option value="Bachelor Courses">Bachelor Courses</option>
                      </select>
                    </div>
                  </div>

                  {/* Education */}
                  <div>
                    <label htmlFor="education" className="block text-sm font-medium mb-2">
                      Education Background
                    </label>
                    <Textarea
                      id="education"
                      name="education"
                      rows={2}
                      value={studentDetails.education || ''}
                      onChange={handleStudentDetailsChange}
                      placeholder="Previous degrees and education"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Current University */}
                    <div>
                      <label htmlFor="currentUniversity" className="block text-sm font-medium mb-2">
                        Current University
                      </label>
                      <div className="relative">
                        <FiBook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="currentUniversity"
                          name="currentUniversity"
                          value={studentDetails.currentUniversity || ''}
                          onChange={handleStudentDetailsChange}
                          className="pl-9"
                          placeholder="University name"
                        />
                      </div>
                    </div>

                    {/* Department */}
                    <div>
                      <label htmlFor="department" className="block text-sm font-medium mb-2">
                        Department
                      </label>
                      <div className="relative">
                        <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="department"
                          name="department"
                          value={studentDetails.department || ''}
                          onChange={handleStudentDetailsChange}
                          className="pl-9"
                          placeholder="Department or faculty"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {formData.memberType === 'Faculty' && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold border-b pb-2">Faculty Information</h3>
                
                <div className="grid grid-cols-1 gap-4 mt-4">
                  {/* Title */}
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium mb-2">
                      Title
                    </label>
                    <div className="relative">
                      <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="title"
                        name="title"
                        value={facultyDetails.title || ''}
                        onChange={handleFacultyDetailsChange}
                        className="pl-9"
                        placeholder="e.g. Professor, Associate Professor"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Department */}
                    <div>
                      <label htmlFor="department" className="block text-sm font-medium mb-2">
                        Department
                      </label>
                      <div className="relative">
                        <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="department"
                          name="department"
                          value={facultyDetails.department || ''}
                          onChange={handleFacultyDetailsChange}
                          className="pl-9"
                          placeholder="Department name"
                        />
                      </div>
                    </div>

                    {/* University */}
                    <div>
                      <label htmlFor="university" className="block text-sm font-medium mb-2">
                        University
                      </label>
                      <div className="relative">
                        <FiBook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="university"
                          name="university"
                          value={facultyDetails.university || ''}
                          onChange={handleFacultyDetailsChange}
                          className="pl-9"
                          placeholder="University name"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label htmlFor="address" className="block text-sm font-medium mb-2">
                      Address
                    </label>
                    <div className="relative">
                      <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="address"
                        name="address"
                        value={facultyDetails.address || ''}
                        onChange={handleFacultyDetailsChange}
                        className="pl-9"
                        placeholder="Office or work address"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Phone */}
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium mb-2">
                        Phone
                      </label>
                      <div className="relative">
                        <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="phone"
                          name="phone"
                          value={facultyDetails.phone || ''}
                          onChange={handleFacultyDetailsChange}
                          className="pl-9"
                          placeholder="Contact phone"
                        />
                      </div>
                    </div>

                    {/* Fax */}
                    <div>
                      <label htmlFor="fax" className="block text-sm font-medium mb-2">
                        Fax
                      </label>
                      <div className="relative">
                        <FiFileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                          id="fax"
                          name="fax"
                          value={facultyDetails.fax || ''}
                          onChange={handleFacultyDetailsChange}
                          className="pl-9"
                          placeholder="Fax number"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Scholar Profile URL */}
                  <div>
                    <label htmlFor="scholarProfileUrl" className="block text-sm font-medium mb-2">
                      Scholar Profile URL
                    </label>
                    <div className="relative">
                      <FiGlobe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="scholarProfileUrl"
                        name="scholarProfileUrl"
                        value={facultyDetails.scholarProfileUrl || ''}
                        onChange={handleFacultyDetailsChange}
                        className="pl-9"
                        placeholder="Google Scholar or academic profile URL"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {formData.memberType === 'Alumni' && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold border-b pb-2">Alumni Information</h3>
                
                <div className="grid grid-cols-1 gap-4 mt-4">
                  {/* Graduation Type */}
                  <div>
                    <label htmlFor="graduationType" className="block text-sm font-medium mb-2">
                      Graduation Type
                    </label>
                    <div className="relative">
                      <FiAward className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="graduationType"
                        name="graduationType"
                        value={alumnusDetails.graduationType || ''}
                        onChange={handleAlumnusDetailsChange}
                        className="pl-9"
                        placeholder="e.g. Ph.D., Masters"
                      />
                    </div>
                  </div>

                  {/* Graduation Date */}
                  <div>
                    <label htmlFor="graduationDate" className="block text-sm font-medium mb-2">
                      Graduation Date
                    </label>
                    <div className="relative">
                      <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="graduationDate"
                        name="graduationDate"
                        type="date"
                        value={alumnusDetails.graduationDate || ''}
                        onChange={handleAlumnusDetailsChange}
                        className="pl-9"
                      />
                    </div>
                  </div>

                  {/* Education */}
                  <div>
                    <label htmlFor="education" className="block text-sm font-medium mb-2">
                      Education at Lab
                    </label>
                    <Textarea
                      id="education"
                      name="education"
                      rows={2}
                      value={alumnusDetails.education || ''}
                      onChange={handleAlumnusDetailsChange}
                      placeholder="Description of education at the lab"
                    />
                  </div>

                  {/* Current Affiliation */}
                  <div>
                    <label htmlFor="currentAffiliation" className="block text-sm font-medium mb-2">
                      Current Affiliation
                    </label>
                    <div className="relative">
                      <FiBriefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        id="currentAffiliation"
                        name="currentAffiliation"
                        value={alumnusDetails.currentAffiliation || ''}
                        onChange={handleAlumnusDetailsChange}
                        className="pl-9"
                        placeholder="Current job or institution"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isEditMode && (
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 rounded-lg p-3 text-sm">
                <p>You can upload a profile image after creating the member, or add it now using the upload area above.</p>
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => {
              setFormData({
                fullName: '',
                email: '',
                researchInterests: '',
                memberType: '',
                profileImageUrl: ''
              });
              setSelectedImage(null);
              setPreviewUrl(null);
              onOpenChange(false);
            }}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button 
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {selectedImage ? 'Uploading Image...' : isEditMode ? 'Saving Changes...' : 'Creating Member...'}
              </>
            ) : (
              isEditMode ? 'Save Changes' : 'Create Member'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MemberFormDialog; 