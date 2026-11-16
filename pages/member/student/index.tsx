import Seo from "@/components/Seo";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { getAllMembers } from '@/pages/api/member';
import { useEffect, useRef, useState } from 'react';
import type { GetServerSideProps } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.visionlab.ai.vn/api';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { FiMail, FiBook, FiHome, FiSearch } from 'react-icons/fi';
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
  studentDetails: {
    studentType: string;
    education: string;
    currentUniversity: string;
    department: string;
  } | null;
}

interface GroupedStudents {
  [key: string]: Member[];
}

type StudentPageProps = { initialStudents: GroupedStudents };

export default function StudentPage({ initialStudents }: StudentPageProps) {
  const [groupedStudents, setGroupedStudents] = useState<GroupedStudents>(initialStudents);
  const [loading, setLoading] = useState(Object.keys(initialStudents).length === 0);
  const firstRun = useRef(Object.keys(initialStudents).length > 0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const debouncedSearch = useDebounce(searchKeyword, 400);
  const router = useRouter();

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    const fetchStudents = async () => {
      try {
        setLoading(true);
        const response = await getAllMembers('Student', debouncedSearch);
        if (response.data.isSuccess) {
          setGroupedStudents(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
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

  const renderStudentCard = (member: Member, index: number) => (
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
            src={member.profileImageUrl || "/placeholder.png"}
            alt={member.fullName}
            width={300}
            height={225}
            className="object-cover object-[center_20%] w-full h-full hover:scale-105 transition-transform duration-700"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 320px"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "/placeholder.png";
            }}
          />
        </div>
        <CardHeader className="pb-2">
          <CardTitle className="text-xl text-primary">
            <Link href={`/member/${member.slug || member.id}`}>{member.fullName}</Link>
          </CardTitle>
          {member.studentDetails?.studentType && (
            <Badge variant="outline" className="bg-primary/5 text-primary border-0 font-normal">
              {member.studentDetails.studentType}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {member.studentDetails?.education && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">Education:</span> 
              <span>{member.studentDetails.education}</span>
            </p>
          )}
          
          {member.studentDetails?.currentUniversity && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">University:</span> 
              <span>{member.studentDetails.currentUniversity}</span>
            </p>
          )}
          
          {member.studentDetails?.department && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">Department:</span> 
              <span>{member.studentDetails.department}</span>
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
                className="inline-flex items-center gap-1 text-xs bg-primary/5 hover:bg-primary/10 text-primary px-2 py-1 rounded-full transition-colors max-w-[180px]"
              >
                <FiMail className="flex-shrink-0" size={12} />
                <span className="truncate">{member.email}</span>
              </a>
            )}
            
            {member.studentDetails?.studentType && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full">
                <FiBook size={12} /> {member.studentDetails.studentType}
              </span>
            )}
            
            {member.studentDetails?.currentUniversity && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full max-w-[180px]">
                <FiHome className="flex-shrink-0" size={12} />
                <span className="truncate">{member.studentDetails.currentUniversity}</span>
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <>
      <Seo
        title="Student Researchers | CVAR Lab, FPT University Can Tho"
        description="30 student researchers working on computer vision, deep learning, NLP and AI applications at CVAR Lab, FPT University Can Tho."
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
              Student Researchers – CVAR Lab
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground mb-6 max-w-3xl"
            >
              Meet our talented students who are conducting cutting-edge research 
              and developing innovative solutions in computational and cognitive science.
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
                placeholder="Search students by name, interests..."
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
                    <p className="text-sm text-muted-foreground mb-2">Loading student data...</p>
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
            <div className="space-y-12">
              {Object.entries(groupedStudents).map(([courseType, students]) => (
                <div key={courseType} className="space-y-6">
                  <h2 className="text-2xl font-semibold text-primary">{courseType}</h2>
                  <motion.div 
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                  >
                    {students.length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <div className="text-muted-foreground text-lg">No students found in this category.</div>
                      </div>
                    ) : (
                      students.map((member, index) => renderStudentCard(member, index))
                    )}
                  </motion.div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<StudentPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  try {
    const response = await fetch(`${API_BASE}/member?memberType=Student`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return { props: { initialStudents: {} } };
    const json = await response.json();
    const data = json?.data && typeof json.data === 'object' && !Array.isArray(json.data) ? json.data : {};
    return { props: { initialStudents: data } };
  } catch {
    return { props: { initialStudents: {} } };
  }
}; 