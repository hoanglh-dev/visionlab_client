import Seo from "@/components/Seo";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { getAllMembers } from '@/pages/api/member';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { FiMail, FiPhone, FiExternalLink, FiSearch } from 'react-icons/fi';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Member {
  id: string;
  slug?: string | null;
  fullName: string;
  email: string;
  researchInterests: string;
  profileImageUrl: string;
  memberType: string;
  facultyDetails: {
    title: string;
    department: string;
    university: string;
    address: string;
    phone: string;
    fax: string;
    scholarProfileUrl: string;
  } | null;
}

export default function FacultyPage() {
  const [faculty, setFaculty] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const debouncedSearch = useDebounce(searchKeyword, 400);
  const router = useRouter();

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        setLoading(true);
        const response = await getAllMembers('Faculty', debouncedSearch);
        if (response.data.isSuccess) {
          setFaculty(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching faculty:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFaculty();
  }, [debouncedSearch]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const handleCardClick = (memberId: string) => {
    router.push(`/member/${memberId}`);
  };

  return (
    <>
      <Seo
        title="Supervisors & Mentors | CVAR Lab"
        description="Faculty members and supervisors of CVAR Lab at FPT University."
      />

      <div className="container mx-auto px-4 py-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-6xl mx-auto"
        >
          <div className="mb-8 bg-card border border-border/40 backdrop-blur-sm p-6 rounded-xl shadow-sm">
            <motion.h1 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4 text-3xl md:text-4xl font-bold text-primary"
            >
              Supervisor/Mentor
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground mb-6 max-w-3xl"
            >
              Our distinguished Supervisor/Mentor are leading researchers in their fields, 
              driving innovation and excellence in computational and cognitive algorithms research.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="max-w-md relative"
            >
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search faculty by name, research interests..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 border-primary/20 focus-visible:ring-primary"
              />
            </motion.div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <Card key={item} className="overflow-hidden border-0 shadow-md">
                  <div className="p-2">
                    <p className="text-sm text-muted-foreground mb-2">Loading faculty data...</p>
                    <Skeleton className="h-[225px] w-full rounded-md mb-4" />
                    <Skeleton className="h-8 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {faculty.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <div className="text-muted-foreground text-lg">No faculty members found matching your search.</div>
                </div>
              ) : (
                faculty.map((member, index) => (
                  <motion.div 
                    key={member.id}
                    variants={item} 
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Card 
                      className="overflow-hidden h-full border-primary/10 hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => handleCardClick(member.slug || member.id)}
                    >
                      <div className="aspect-[4/3] relative overflow-hidden">
                        <Image
                          src={member.profileImageUrl || `https://placehold.co/300x225?text=${encodeURIComponent(member.fullName.trim())}`}
                          alt={member.fullName}
                          width={300}
                          height={225}
                          className="object-cover object-[center_20%] w-full h-full hover:scale-105 transition-transform duration-700"
                          unoptimized={true}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://placehold.co/300x225?text=${encodeURIComponent(member.fullName.trim())}`;
                          }}
                        />
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xl text-primary">
            <Link href={`/member/${member.slug || member.id}`}>{member.fullName}</Link>
          </CardTitle>
                        {member.facultyDetails?.title && (
                          <Badge variant="outline" className="bg-primary/5 text-primary border-0 font-normal">
                            {member.facultyDetails.title}
                          </Badge>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {member.facultyDetails?.department && (
                          <p className="flex items-start gap-2 text-sm">
                            <span className="font-medium text-primary min-w-[80px]">Department:</span> 
                            <span>{member.facultyDetails.department}</span>
                          </p>
                        )}
                        
                        {member.facultyDetails?.university && (
                          <p className="flex items-start gap-2 text-sm">
                            <span className="font-medium text-primary min-w-[80px]">University:</span> 
                            <span>{member.facultyDetails.university}</span>
                          </p>
                        )}
                        
                        {member.researchInterests && (
                          <p className="flex items-start gap-2 text-sm">
                            <span className="font-medium text-primary min-w-[80px]">Research:</span> 
                            <span className="line-clamp-2">{member.researchInterests}</span>
                          </p>
                        )}
                        
                        <div className="pt-3 flex flex-wrap gap-2">
                          {member.email && (
                            <a 
                              href={`mailto:${member.email}`}
                              className="inline-flex items-center gap-1 text-xs bg-primary/5 hover:bg-primary/10 text-primary px-2 py-1 rounded-full transition-colors"
                            >
                              <FiMail size={12} /> {member.email}
                            </a>
                          )}
                          
                          {member.facultyDetails?.phone && (
                            <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full">
                              <FiPhone size={12} /> {member.facultyDetails.phone}
                            </span>
                          )}
                          
                          {member.facultyDetails?.scholarProfileUrl && (
                            <a 
                              href={member.facultyDetails.scholarProfileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs bg-primary/5 hover:bg-primary/10 text-primary px-2 py-1 rounded-full transition-colors"
                            >
                              <FiExternalLink size={12} /> Scholar Profile
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </>
  );
} 