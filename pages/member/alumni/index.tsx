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
import { FiMail, FiBook, FiSearch, FiBriefcase, FiCalendar } from 'react-icons/fi';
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
  alumnusDetails: {
    graduationType: string;
    graduationDate: string;
    education: string;
    currentAffiliation: string;
  } | null;
}

interface AlumniByYear {
  [year: string]: Member[];
}

type AlumniPageProps = { initialAlumni: AlumniByYear };

export default function AlumniPage({ initialAlumni }: AlumniPageProps) {
  const router = useRouter();
  const initialYears = Object.keys(initialAlumni).sort((a, b) => Number(b) - Number(a));
  const [alumniByYear, setAlumniByYear] = useState<AlumniByYear>(initialAlumni);
  const [loading, setLoading] = useState(initialYears.length === 0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const debouncedSearch = useDebounce(searchKeyword, 400);
  const [yearOrder, setYearOrder] = useState<string[]>(initialYears);
  const firstRun = useRef(initialYears.length > 0);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    const fetchAlumni = async () => {
      try {
        setLoading(true);
        const response = await getAllMembers('Alumni', debouncedSearch);
        if (response.data.isSuccess) {
          setAlumniByYear(response.data.data);
          setYearOrder(Object.keys(response.data.data).sort((a, b) => Number(b) - Number(a)));        }
      } catch (error) {
        console.error('Error fetching alumni:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumni();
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

  const renderAlumniCard = (member: Member, index: number) => (
    <motion.div 
      key={member.id}
      variants={item} 
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="overflow-hidden h-[740px] flex flex-col border-primary/10 hover:shadow-lg transition-all duration-300 group">
        <div className="aspect-square relative overflow-hidden">
          <Image
            src={member.profileImageUrl || "/placeholder.png"}
            alt={member.fullName}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-[center_20%] w-full h-full hover:scale-105 transition-transform duration-700"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "/placeholder.png";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        <CardHeader className="pb-2">
          <CardTitle className="text-xl text-primary">
            <Link href={`/member/${member.slug || member.id}`}>{member.fullName}</Link>
          </CardTitle>
          {member.alumnusDetails?.graduationType && (
            <Badge variant="outline" className="bg-primary/5 text-primary border-0 font-normal">
              {member.alumnusDetails.graduationType}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {member.alumnusDetails?.graduationDate && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">Graduated:</span> 
              <span>{new Date(member.alumnusDetails.graduationDate).toLocaleDateString()}</span>
            </p>
          )}
          
          {member.alumnusDetails?.education && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">Education:</span> 
              <span>{member.alumnusDetails.education}</span>
            </p>
          )}
          
          {member.alumnusDetails?.currentAffiliation && (
            <p className="flex items-start gap-2 text-sm">
              <span className="font-medium text-primary min-w-[80px]">Current:</span> 
              <span>{member.alumnusDetails.currentAffiliation}</span>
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
            
            {member.alumnusDetails?.graduationType && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full">
                <FiBook size={12} /> {member.alumnusDetails.graduationType}
              </span>
            )}
            
            {member.alumnusDetails?.currentAffiliation && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full">
                <FiBriefcase size={12} /> {member.alumnusDetails.currentAffiliation.split(' ')[0]}
              </span>
            )}
            
            {member.alumnusDetails?.graduationDate && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/5 text-primary px-2 py-1 rounded-full">
                <FiCalendar size={12} /> {new Date(member.alumnusDetails.graduationDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  const handleCardClick = (memberId: string) => {
    router.push(`/member/${memberId}`);
  };

  return (
    <>
      <Seo
        title="Alumni | CVAR Lab, FPT University Can Tho"
        description="Former CVAR Lab members now working in academia, industry and research."
      />

      <div className="min-h-screen w-full bg-background">
        <div className="w-full px-4 py-8 md:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-[2000px] mx-auto"
          >
            <div className="mb-12 bg-card border border-border/40 backdrop-blur-sm p-8 rounded-xl shadow-sm">
              <motion.h1 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-4 text-4xl md:text-5xl font-bold text-primary"
              >
                Alumni – CVAR Lab
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-muted-foreground mb-8 max-w-3xl text-lg"
              >
                Our distinguished alumni have gone on to make significant contributions in 
                academia, industry, and research across the globe after their time with our lab.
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
                  placeholder="Search alumni by name, affiliation..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="pl-10 border-primary/20 focus-visible:ring-primary h-12 text-lg"
                />
              </motion.div>
            </div>

            {loading ? (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
                  <Card key={item} className="overflow-hidden border-0 shadow-md">
                    <div className="p-2">
                      <p className="text-sm text-muted-foreground mb-2">Loading alumni data...</p>
                      <Skeleton className="aspect-square w-full rounded-md mb-4" />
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
                className="space-y-16"
              >
                {yearOrder.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-muted-foreground text-lg">No alumni found matching your search.</div>
                  </div>
                ) : (
                  yearOrder.map((year) => (
                    <div key={year} className="space-y-8">
                      <h2 className="text-3xl font-bold text-primary border-b pb-4">
                        Class of {year}
                      </h2>
                      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                        {alumniByYear[year]?.map((member, index) => (
                          <div 
                            key={member.id} 
                            className="cursor-pointer hover:shadow-lg transition-shadow h-full flex flex-col"
                            onClick={() => handleCardClick(member.slug || member.id)}
                          >
                            {renderAlumniCard(member, index)}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<AlumniPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  try {
    const response = await fetch(`${API_BASE}/member?memberType=Alumni`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return { props: { initialAlumni: {} } };
    const json = await response.json();
    const data = json?.data && typeof json.data === 'object' && !Array.isArray(json.data) ? json.data : {};
    return { props: { initialAlumni: data } };
  } catch {
    return { props: { initialAlumni: {} } };
  }
}; 