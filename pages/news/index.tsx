import type { GetServerSideProps } from "next";
import Seo from "@/components/Seo";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getNews, NewsDto } from '@/pages/api/news';
import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { FiCalendar, FiMapPin, FiClock } from 'react-icons/fi';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.visionlab.ai.vn/api';

export default function NewsPage({ initialNews = [] }: { initialNews?: NewsDto[] }) {
  const [news, setNews] = useState<NewsDto[]>(initialNews);
  const [loading, setLoading] = useState(initialNews.length === 0);
  const skipInitialFetch = useRef(initialNews.length > 0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const debouncedSearch = useDebounce(searchKeyword, 400);

  useEffect(() => {
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      return;
    }

    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await getNews(selectedCategory, debouncedSearch);
        if (response.data.isSuccess) {
          setNews(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching news:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [debouncedSearch, selectedCategory]);

  // Get unique categories
  const categories = Array.from(
    new Set(news.map((item) => item.category).filter(Boolean))
  );

  const formatDate = (dateString: string) => {
    try {
      if (!dateString || dateString === "0001-01-01T00:00:00") return "N/A";
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <>
      <Seo
        title="News | CVAR Lab"
        description="Latest news, events and achievements from CVAR Lab members and students."
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-4 text-3xl font-bold tracking-tight">Latest News</h1>
          <p className="text-muted-foreground mb-6">
            Stay updated with the latest developments, publications, and events from our lab.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search news..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
              </div>
            </div>
            
            {categories.length > 0 && (
              <div className="flex-shrink-0 flex items-center space-x-2 overflow-x-auto pb-2">
                <Button 
                  variant={selectedCategory === '' ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setSelectedCategory('')}
                  className="rounded-full"
                >
                  All
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                    className="rounded-full"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-8">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <Skeleton className="h-8 w-64 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {news.length === 0 ? (
              <div className="text-center text-muted-foreground py-16 bg-muted/20 rounded-lg border border-dashed">
                <div className="flex justify-center mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v10"/><path d="M9 7l6 0"/><path d="M9 11l6 0"/><path d="M15 19l4 -4"/><path d="M15 15l4 4"/></svg>
                </div>
                <h3 className="text-xl font-medium mb-2">No news found</h3>
                <p className="max-w-sm mx-auto">Try adjusting your search or check back later for new announcements.</p>
              </div>
            ) : (
              news.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="md:flex">
                    {item.imageUrl && (
                      <div className="md:w-1/3 md:flex-shrink-0">
                        <div className="relative h-60 md:h-full">
                          <Image 
                            src={item.imageUrl}
                            alt={item.title}
                            width={400}
                            height={300}
                            className="object-cover w-full h-full"
                            unoptimized={true}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "https://placehold.co/400x300?text=News";
                            }}
                          />
                        </div>
                      </div>
                    )}
                    <div className={`${item.imageUrl ? 'md:w-2/3' : 'w-full'}`}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <Link href={`/news/${item.slug || item.id}`} className="hover:underline">
                              <CardTitle className="text-2xl text-primary">{item.title}</CardTitle>
                            </Link>
                            <CardDescription className="flex items-center gap-1 mt-1">
                              <FiClock className="text-muted-foreground" size={14} />
                              {formatDate(item.createdAt)}
                            </CardDescription>
                          </div>
                          {item.category && (
                            <Badge variant="outline" className="bg-primary/5 text-primary">
                              {item.category}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="mb-4 line-clamp-2">{item.shortDescription}</p>
                        <div className="text-sm text-muted-foreground line-clamp-3">
                          {item.content}
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-between items-center">
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                          {item.eventDate && item.eventDate !== "0001-01-01T00:00:00" && (
                            <div className="flex items-center gap-1">
                              <FiCalendar size={14} />
                              <span>Event date: {formatDate(item.eventDate)}</span>
                            </div>
                          )}
                          {item.eventLocation && (
                            <div className="flex items-center gap-1">
                              <FiMapPin size={14} />
                              <span>{item.eventLocation}</span>
                            </div>
                          )}
                        </div>
                        <Button asChild variant="ghost" size="sm" className="ml-auto">
                          <Link href={`/news/${item.slug || item.id}`}>
                            Read more
                          </Link>
                        </Button>
                      </CardFooter>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        <div className="mt-12 text-center">
          <Button asChild variant="outline">
            <Link href="/publication">View Our Publications</Link>
          </Button>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  try {
    const response = await fetch(`${API_BASE}/news`, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      return { props: { initialNews: [] } };
    }
    const json = await response.json();
    return { props: { initialNews: Array.isArray(json?.data) ? json.data : [] } };
  } catch {
    return { props: { initialNews: [] } };
  }
};
