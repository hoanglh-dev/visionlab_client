import Seo from "@/components/Seo";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useRef, useState } from 'react';
import type { GetServerSideProps } from 'next';
import { groupPublicationsByYearAndType } from '@/lib/publications';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.visionlab.ai.vn/api';
import { getPublicationsByTypeName } from '@/pages/api/publication';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { FiExternalLink, FiCode, FiCalendar, FiFileText, FiUsers } from 'react-icons/fi';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Publication {
  id: string;
  slug?: string | null;
  code: string;
  title: string;
  authors: string;
  conference: string;
  conferenceFullName: string;
  conferenceYear: number;
  publicationTypeId: string;
  publicationTypeName: string;
  publishedDate: string;
  abstract: string;
  paperUrl: string;
  codeUrl: string;
  newsId: string | null;
  createdAt: string;
  updatedAt: string | null;
  authorDetails: {
    memberId: string;
    fullName: string;
    email: string;
    authorOrder: number;
    isCorrespondingAuthor: boolean;
    isEqualContribution: boolean;
  }[];
  keywords: string[];
}

interface PublicationsByType {
  [type: string]: Publication[];
}

type PublicationsPageProps = {
  initialPublications: PublicationsByType;
  initialYears: number[];
};

export default function InternationalPublicationsPage({ initialPublications, initialYears }: PublicationsPageProps) {
  const [publications, setPublications] = useState<PublicationsByType>(initialPublications);
  const [loading, setLoading] = useState(Object.keys(initialPublications).length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [allAvailableYears, setAllAvailableYears] = useState<number[]>(initialYears);
  const skipInitialYears = useRef(initialYears.length > 0);
  const skipInitialPublications = useRef(Object.keys(initialPublications).length > 0);
  const [selectedType, setSelectedType] = useState<string>('International');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch all years ONCE on mount (unfiltered)
  useEffect(() => {
    if (skipInitialYears.current) {
      skipInitialYears.current = false;
      return;
    }

    const fetchAllYears = async () => {
      try {
        const response = await getPublicationsByTypeName(selectedType, '', undefined);
        if (response.isSuccess) {
          const years = new Set<number>();
          response.data.forEach(yearGroup => {
            years.add(parseInt(yearGroup.key));
          });
          setAllAvailableYears(Array.from(years).sort((a, b) => b - a));
        }
      } catch (error) {
        console.error('Error fetching all years:', error);
      }
    };
    fetchAllYears();
  }, [selectedType]);

  // Fetch publications (filtered)
  useEffect(() => {
    if (
      skipInitialPublications.current &&
      debouncedSearchTerm === '' &&
      selectedYear === 'all' &&
      selectedType === 'International'
    ) {
      skipInitialPublications.current = false;
      return;
    }
    skipInitialPublications.current = false;

    const fetchPublications = async () => {
      try {
        setLoading(true);
        const response = await getPublicationsByTypeName(
          selectedType, 
          debouncedSearchTerm,
          selectedYear !== 'all' ? parseInt(selectedYear) : undefined
        );
        
        if (response.isSuccess) {
          setPublications(groupPublicationsByYearAndType(response.data).groups);
        }
      } catch (error) {
        console.error('Error fetching publications:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPublications();
  }, [debouncedSearchTerm, selectedYear, selectedType]);

  return (
    <>
      <Seo
        title="International Publications | CVAR Lab, FPT University Can Tho"
        description="Peer-reviewed papers by CVAR Lab in IEEE, ACM and Springer venues, including CVPR Workshops 2023 (AICity Challenge)."
      />
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold">International Publications – CVAR Lab</h1>
          <div className="flex gap-4 items-center">
            {/* Publication Type Select */}
            <div>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-[220px]" aria-label="Publication type">
                  <SelectValue placeholder="Publication Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="International">All International</SelectItem>
                  <SelectItem value="International conferences">International conferences</SelectItem>
                  <SelectItem value="International journal">International journal</SelectItem>
                  <SelectItem value="International patent">International patent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[180px]" aria-label="Publication year">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {allAvailableYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="w-64">
              <Input
                type="text"
                placeholder="Search publications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-8 w-48" />
                <div className="grid gap-4">
                  {[1, 2].map((j) => (
                    <Card key={j} className="overflow-hidden">
                      <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2 mt-2" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3 mt-2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : Object.keys(publications).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No publications found</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(publications).map(([type, pubs]) => (
              <div key={type} className="space-y-6">
                <h2 className="text-2xl font-bold tracking-tight border-b pb-2 flex items-center gap-2">
                  {type}
                  <Badge variant="secondary" className="ml-2 px-2 py-1 text-base font-semibold flex items-center gap-1">
                    ({pubs.length})
                  </Badge>
                </h2>
                {pubs.map((pub) => (
                  <Card key={pub.id} className="overflow-hidden hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-1">
                          <CardTitle className="text-xl">{pub.title}</CardTitle>
                          <div className="text-sm text-muted-foreground">
                            {pub.code ? (
                              /^https?:\/\//.test(pub.code) ? (
                                <a
                                  href={pub.code}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-primary hover:text-primary/80"
                                  title={`Open DOI link`}
                                >
                                  DOI: {pub.code}
                                </a>
                              ) : (
                                <a
                                  href={`https://doi.org/${pub.code}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-primary hover:text-primary/80"
                                  title={`Open DOI link`}
                                >
                                  DOI: {pub.code}
                                </a>
                              )
                            ) : (
                              <span>DOI: N/A</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {pub.paperUrl && (
                            <a
                              href={pub.paperUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80"
                              title="View Paper"
                            >
                              <FiExternalLink className="h-5 w-5" />
                            </a>
                          )}
                          {pub.codeUrl && (
                            <a
                              href={pub.codeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80"
                              title="View Code"
                            >
                              <FiCode className="h-5 w-5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-start gap-2">
                          <FiUsers className="h-4 w-4 mt-1 flex-shrink-0" />
                          <div className="space-y-1">
                            <div className="text-sm text-muted-foreground">{pub.authors}</div>
                            {pub.authorDetails && pub.authorDetails.length > 0 && (
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {pub.authorDetails.map((author) => (
                                  <div key={author.memberId} className="flex items-center text-sm">
                                    <span>{author.fullName}</span>
                                    {author.isCorrespondingAuthor && (
                                      <span className="ml-1 text-xs bg-primary/10 text-primary px-1 rounded">
                                        Corresponding
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FiFileText className="h-4 w-4" />
                          <span>{pub.conferenceFullName || pub.conference}</span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FiCalendar className="h-4 w-4" />
                          <span>Published: {format(new Date(pub.publishedDate), 'MMMM d, yyyy')}</span>
                        </div>

                        {pub.abstract && (
                          <div className="text-sm text-muted-foreground">
                            <p className="line-clamp-3">{pub.abstract}</p>
                          </div>
                        )}

                        {pub.keywords && pub.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {pub.keywords.map((keyword, index) => (
                              <Badge key={index} variant="secondary">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<PublicationsPageProps> = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=600');

  try {
    const response = await fetch(
      `${API_BASE}/publication?publicationTypeName=International`,
      { headers: { Accept: 'application/json' } }
    );
    if (!response.ok) return { props: { initialPublications: {}, initialYears: [] } };
    const json = await response.json();
    const { groups, years } = groupPublicationsByYearAndType(json?.data || []);
    return { props: { initialPublications: groups, initialYears: years } };
  } catch {
    return { props: { initialPublications: {}, initialYears: [] } };
  }
}; 