import type { GetServerSideProps } from "next";
import Seo, { SITE_URL } from "@/components/Seo";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { getNewsById, NewsDto } from "@/pages/api/news";
import { PublicationDto } from "@/pages/api/publication";
import {
  NewsCommentDto,
  NewsReplyDto,
  NewsReactionDto,
  CommentReactionDto,
} from "@/pages/api/news-comment";
import { formatDate } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import Link from "next/link";
import { FiCalendar, FiClock, FiMapPin, FiUser } from "react-icons/fi";
import { FiCode, FiFile, FiArrowLeft } from "react-icons/fi";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import NewsInteractions from "@/components/news/NewsInteractions";

interface NewsDetails extends NewsDto {
  author?: {
    id: string;
    name: string;
  };
  comments?: NewsCommentDto[];
  replies?: NewsReplyDto[];
  reactions?: NewsReactionDto[];
  commentReactions?: CommentReactionDto[];
  publications?: PublicationDto[];
  categories?: string[];
}

const NewsDetailsPage = ({ initialNews }: { initialNews: NewsDetails | null }) => {
  const router = useRouter();
  const { id } = router.query;
  const [news, setNews] = useState<NewsDetails | null>(initialNews);
  const [loading, setLoading] = useState(!initialNews);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Dữ liệu đã có sẵn từ server-side render cho đúng bài này.
    if (initialNews && (initialNews.id === id || initialNews.slug === id)) {
      return;
    }

    const fetchNewsDetails = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const newsData = await getNewsById(id as string);
        setNews(newsData);
      } catch (err) {
        console.error("Error fetching news details:", err);
        setError("Failed to load news details");
      } finally {
        setLoading(false);
      }
    };

    fetchNewsDetails();
  }, [id, initialNews]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-card border border-border rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-2 mb-8">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div>
                <p className="text-sm text-muted-foreground">
                  Loading news data...
                </p>
                <Skeleton className="h-6 w-40" />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Title:</p>
                <Skeleton className="h-12 w-3/4" />
              </div>

              <div className="flex flex-wrap gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Published date:
                  </p>
                  <Skeleton className="h-6 w-40" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Event date:
                  </p>
                  <Skeleton className="h-6 w-40" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Location:
                  </p>
                  <Skeleton className="h-6 w-36" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Author:</p>
                  <Skeleton className="h-6 w-32" />
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Category:</p>
                <Skeleton className="h-6 w-24" />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Image:</p>
                <Skeleton className="h-[400px] w-full rounded-xl" />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Short description:
                </p>
                <Skeleton className="h-8 w-full" />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Content:</p>
                <div className="space-y-2">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-5/6" />
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Publications:
                </p>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <Skeleton className="h-[200px] w-full rounded-xl" />
                  <Skeleton className="h-[200px] w-full rounded-xl" />
                  <Skeleton className="h-[200px] w-full rounded-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto text-center bg-card border border-border p-8 rounded-2xl shadow-xl">
          <div className="text-red-500 mb-4 text-5xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="h-16 w-16 mx-auto"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Error</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button
            onClick={() => router.push("/news")}
            className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all"
          >
            <FiArrowLeft className="mr-2" /> Return to News
          </Button>
        </div>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto text-center bg-card border border-border p-8 rounded-2xl shadow-xl">
          <div className="text-amber-500 mb-4 text-5xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="h-16 w-16 mx-auto"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">
            News Not Found
          </h2>
          <p className="text-muted-foreground mb-6">
            The news article you&apos;re looking for doesn&apos;t exist or has
            been removed.
          </p>
          <Button
            onClick={() => router.push("/news")}
            className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all"
          >
            <FiArrowLeft className="mr-2" /> Return to News
          </Button>
        </div>
      </div>
    );
  }

  const publishedIso =
    news.publishedDate && !news.publishedDate.startsWith("0001")
      ? news.publishedDate
      : news.createdAt;

  return (
    <>
      <Seo
        title={`${news.title} | CVAR Lab`}
        description={news.shortDescription || news.content || news.title}
        image={news.imageUrl || undefined}
        type="article"
        publishedTime={publishedIso}
        modifiedTime={news.updatedAt || publishedIso}
        jsonLd={[{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: news.title,
          description: news.shortDescription || news.title,
          image: news.imageUrl ? [encodeURI(news.imageUrl)] : [`${SITE_URL}/og-default.jpg`],
          datePublished: publishedIso,
          dateModified: news.updatedAt || publishedIso,
          author: { "@type": "Organization", name: "CVAR Lab" },
          publisher: {
            "@type": "Organization",
            name: "CVAR Lab",
            logo: { "@type": "ImageObject", url: `${SITE_URL}/og-default.jpg` },
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${SITE_URL}/news/${news.slug || news.id}`,
          },
        },
        breadcrumbJsonLd([
          { name: "Home", url: SITE_URL },
          { name: "News", url: `${SITE_URL}/news` },
          { name: news.title, url: `${SITE_URL}/news/${news.slug || news.id}` },
        ]),
      ]}
      />

      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-card border border-border rounded-2xl shadow-xl p-8"
          >
            <div className="mb-8">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/news")}
                className="hover:bg-accent transition-colors flex items-center gap-2"
              >
                <FiArrowLeft size={16} /> Back to News
              </Button>
            </div>

            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 border-b border-border pb-4"
            >
              {news.title}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-8"
            >
              <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/50 px-4 py-2 rounded-full text-sm text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <FiClock
                  size={16}
                  className="text-blue-600 dark:text-blue-400"
                />
                <span>Published: {formatDate(news.createdAt)}</span>
              </div>

              {news.eventDate && news.eventDate !== "0001-01-01T00:00:00" && (
                <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/50 px-4 py-2 rounded-full text-sm text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800">
                  <FiCalendar
                    size={16}
                    className="text-green-600 dark:text-green-400"
                  />
                  <span>Event: {formatDate(news.eventDate)}</span>
                </div>
              )}

              {news.eventLocation && (
                <div className="flex items-center gap-2 bg-purple-50 dark:bg-purple-950/50 px-4 py-2 rounded-full text-sm text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  <FiMapPin
                    size={16}
                    className="text-purple-600 dark:text-purple-400"
                  />
                  <span>{news.eventLocation}</span>
                </div>
              )}

              {news.authorName && (
                <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-950/50 px-4 py-2 rounded-full text-sm text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                  <FiUser
                    size={16}
                    className="text-orange-600 dark:text-orange-400"
                  />
                  <span>{news.authorName}</span>
                </div>
              )}
            </motion.div>

            {news.category && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-8"
              >
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20 px-4 py-2 text-base font-medium"
                >
                  {news.category}
                </Badge>
              </motion.div>
            )}

            {news.imageUrl && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mb-10 rounded-2xl overflow-hidden shadow-2xl"
              >
                <Image
                  src={news.imageUrl}
                  alt={news.title}
                  width={1200}
                  height={600}
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  unoptimized={true}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "https://placehold.co/1200x600?text=News";
                  }}
                />
              </motion.div>
            )}

            {news.shortDescription && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mb-8 text-xl font-medium text-foreground bg-muted/50 p-6 rounded-2xl border-l-4 border-primary shadow-lg"
              >
                {news.shortDescription}
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="prose prose-lg dark:prose-invert max-w-none mb-12 bg-muted/30 p-8 rounded-2xl shadow-lg"
              dangerouslySetInnerHTML={{ __html: news.content }}
            />

            {news.publications && news.publications.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-12"
              >
                <Separator className="mb-8" />
                <h2 className="text-3xl font-bold mb-8 text-foreground flex items-center gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="h-8 w-8 text-primary"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1M19 8l-7 5-7-5M5 19h14a2 2 0 002-2V9a2 2 0 00-2-2h-1"
                    />
                  </svg>
                  Related Publications
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {news.publications.map((publication, index) => (
                    <motion.div
                      key={publication.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                    >
                      <Card className="hover:shadow-2xl transition-all duration-300 border-border overflow-hidden h-full bg-card">
                        <div className="absolute top-0 right-0 bg-primary/10 px-3 py-1 text-sm text-primary font-medium rounded-bl-xl">
                          {publication.conferenceYear}
                        </div>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg font-semibold text-foreground">
                            {publication.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                          <p className="flex items-start gap-3">
                            <span className="text-primary min-w-[80px] font-medium">
                              Authors:
                            </span>
                            <span className="text-muted-foreground">
                              {publication.authors}
                            </span>
                          </p>
                          <p className="flex items-start gap-3">
                            <span className="text-primary min-w-[80px] font-medium">
                              Conference:
                            </span>
                            <span className="text-muted-foreground">
                              {publication.conference}
                            </span>
                          </p>
                          {publication.abstract && (
                            <p className="flex items-start gap-3">
                              <span className="text-primary min-w-[80px] font-medium">
                                Abstract:
                              </span>
                              <span className="line-clamp-3 text-muted-foreground">
                                {publication.abstract}
                              </span>
                            </p>
                          )}
                          <p className="flex items-start gap-3">
                            <span className="text-primary min-w-[80px] font-medium">
                              Published:
                            </span>
                            <span className="text-muted-foreground">
                              {formatDate(publication.publishedDate)}
                            </span>
                          </p>
                        </CardContent>
                        <CardFooter className="flex gap-3 pt-3">
                          {publication.paperUrl && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                              <Link
                                href={publication.paperUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2"
                              >
                                <FiFile size={16} /> Paper
                              </Link>
                            </Button>
                          )}
                          {publication.codeUrl && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="hover:bg-accent hover:text-accent-foreground transition-colors"
                            >
                              <Link
                                href={publication.codeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2"
                              >
                                <FiCode size={16} /> Code
                              </Link>
                            </Button>
                          )}
                        </CardFooter>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* News Interactions */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-12"
            >
              <Separator className="mb-8" />
              <NewsInteractions
                newsId={news.id}
                initialComments={news.comments || []}
                initialReplies={news.replies || []}
                initialReactions={news.reactions || []}
                initialCommentReactions={news.commentReactions || []}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default NewsDetailsPage;

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";

export const getServerSideProps: GetServerSideProps = async ({ params, res }) => {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  const id = typeof params?.id === "string" ? params.id : "";
  if (!id) {
    return { notFound: true };
  }

  try {
    const res = await fetch(`${API_BASE}/news/detail/${id}`, {
      headers: { Accept: "application/json" },
    });

    if (res.status === 404) {
      return { notFound: true };
    }

    if (!res.ok) {
      // Lỗi tạm thời: để client tự fetch lại thay vì trả 404 sai.
      return { props: { initialNews: null } };
    }

    const json = await res.json();
    if (!json?.isSuccess || !json?.data) {
      return { notFound: true };
    }

    const slug: string | undefined = json.data.slug;

    // URL cu dang GUID -> redirect 301 sang slug de giu SEO.
    if (slug && slug !== id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return {
        redirect: {
          destination: `/news/${slug}`,
          permanent: true,
        },
      };
    }

    return {
      props: { initialNews: json.data },
    };
  } catch {
    return { props: { initialNews: null } };
  }
};
