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

export default function DomesticPublicationsPage({ initialPublications, initialYears }: PublicationsPageProps) {
  const [publications, setPublications] = useState<PublicationsByType>(initialPublications);
  const [loading, setLoading] = useState(Object.keys(initialPublications).length === 0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Domestic');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [allAvailableYears, setAllAvailableYears] = useState<number[]>(initialYears);
  const skipInitialYears = useRef(initialYears.length > 0);
  const skipInitialPublications = useRef(Object.keys(initialPublications).length > 0);
  const debouncedSearch = useDebounce(searchKeyword, 400);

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
      debouncedSearch === '' &&
      selectedYear === 'all' &&
      selectedType === 'Domestic'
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
          debouncedSearch,
          selectedYear !== 'all' ? parseInt(selectedYear) : undefined
        );
        if (response.isSuccess) {
          setPublications(groupPublicationsByYearAndType(response.data).groups);
        }
      } catch (err) {
        console.error('Error fetching publications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPublications();
  }, [debouncedSearch, selectedType, selectedYear]);

  const formatPublishedDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <>
      <Seo
        title="Domestic Publications | CVAR Lab, FPT University Can Tho"
        description="Domestic journal and conference papers by CVAR Lab members at FPT University Can Tho."
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-4 text-3xl font-bold tracking-tight">Domestic Publications – CVAR Lab</h1>
          <p className="text-muted-foreground mb-4">
            Our research has been published in top-tier domestic conferences and journals.
          </p>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="max-w-md flex-1">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search publications by title, author, or keyword..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
              </div>
            </div>
            <div className="w-full md:w-[200px]">
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger aria-label="Publication type">
                  <SelectValue placeholder="Publication Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Domestic">AllDomestic</SelectItem>
                  <SelectItem value="Domestic journal">Domestic Journal</SelectItem>
                  <SelectItem value="Domestic conference">Domestic Conference</SelectItem>
                  <SelectItem value="Domestic patent">Domestic Patent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full md:w-[200px]">
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger aria-label="Publication year">
                  <SelectValue placeholder="Filter by year" />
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
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader>
                  <Skeleton className="h-8 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-6 w-1/3" />
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {Object.keys(publications).length === 0 ? (
              <div className="text-center text-muted-foreground py-16 bg-muted/20 rounded-lg border border-dashed">
                <div className="flex justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V9l7 4-7 4Z"/></svg>
                </div>
                <h3 className="text-xl font-medium mb-2">No publications found</h3>
                <p className="max-w-sm mx-auto">Try adjusting your search or check back later for new publications.</p>
              </div>
            ) : (
              Object.entries(publications).map(([type, pubs]) => (
                <div key={type} className="space-y-6">
                  <h2 className="text-2xl font-bold tracking-tight border-b pb-2">{type}</h2>
                  {pubs.map((pub) => (
                    <Card key={pub.id} className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-xl text-primary">{pub.title}</CardTitle>
                          <Badge variant="outline" className="bg-primary/5 text-primary">
                            {pub.publicationTypeName}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-0">
                        <div className="flex items-start gap-2">
                          <FiUsers className="mt-1 flex-shrink-0 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{pub.authors}</p>
                            <div className="text-sm text-muted-foreground mt-1">
                              {pub.authorDetails && pub.authorDetails.length > 0 && (
                                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                                  {pub.authorDetails.map((author) => (
                                    <div key={author.memberId} className="flex items-center">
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
                        </div>

                        <div className="flex items-center gap-2">
                          <FiCalendar className="flex-shrink-0 text-muted-foreground" />
                          <div>
                            <span>{pub.conferenceFullName || pub.conference}, {pub.conferenceYear}</span>
                            {pub.publishedDate && (
                              <span className="ml-2 text-sm text-muted-foreground">
                                Published: {formatPublishedDate(pub.publishedDate)}
                              </span>
                            )}
                          </div>
                        </div>

                        {pub.abstract && (
                          <div className="flex items-start gap-2">
                            <FiFileText className="mt-1 flex-shrink-0 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground line-clamp-3">{pub.abstract}</p>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3 pt-2">
                          {pub.paperUrl && pub.paperUrl !== "https://" && (
                            <a 
                              href={pub.paperUrl}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 hover:underline"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FiExternalLink className="h-4 w-4" />
                              Paper
                            </a>
                          )}
                          {pub.codeUrl && pub.codeUrl !== "https://" && (
                            <a 
                              href={pub.codeUrl}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 hover:underline"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FiCode className="h-4 w-4" />
                              Code
                            </a>
                          )}
                        </div>

                        {pub.keywords && pub.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {pub.keywords.map((keyword, index) => (
                              <Badge key={index} variant="secondary" className="text-xs font-normal">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ))
            )}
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
      `${API_BASE}/publication?publicationTypeName=Domestic`,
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