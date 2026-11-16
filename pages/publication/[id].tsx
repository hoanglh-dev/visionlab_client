import type { GetServerSideProps } from "next";
import Seo, { SITE_URL } from "@/components/Seo";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import UserAvatar from "@/components/ui/UserAvatar";
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { getPublicationById } from '@/pages/api/publication'
import { format } from 'date-fns'
import { FiCalendar, FiBookOpen, FiExternalLink } from 'react-icons/fi'
import Image from 'next/image'

interface FacultyDetailsDto {
  title: string;
  department: string;
  university: string;
  address: string;
  phone: string;
  fax: string;
  scholarProfileUrl: string;
}
interface StudentDetailsDto {
  studentType: string;
  education: string;
  currentUniversity: string;
  department: string;
}
interface AlumnusDetailsDto {
  graduationType: string;
  graduationDate?: string;
  currentAffiliation: string;
  education: string;
}
interface PublicationAuthorDetailDto {
  memberId: string;
  fullName: string;
  email: string;
  memberType: string;
  profileImageUrl: string;
  authorOrder: number;
  isCorrespondingAuthor: boolean;
  isEqualContribution: boolean;
  faculty?: FacultyDetailsDto;
  student?: StudentDetailsDto;
  alumnus?: AlumnusDetailsDto;
}
interface PublicationDetailDto {
  id: string;
  slug?: string | null;
  title: string;
  authors: string;
  conference: string;
  conferenceFullName?: string | null;
  conferenceYear?: number;
  publicationTypeName: string;
  publishedDate?: string;
  abstract: string;
  doi: string;
  url: string;
  keywords: string[];
  authorsDetail: PublicationAuthorDetailDto[];
  createdAt: string;
  updatedAt?: string;
}

export default function PublicationDetailPage({ initialPublication }: { initialPublication: PublicationDetailDto | null }) {
  const router = useRouter()
  const { id } = router.query
  const [publication, setPublication] = useState<PublicationDetailDto | null>(initialPublication)
  const [loading, setLoading] = useState(!initialPublication)

  useEffect(() => {
    if (initialPublication && (initialPublication.id === id || initialPublication.slug === id)) {
      return;
    }

    const fetchData = async () => {
      if (!id) return;
      try {
        const res = await getPublicationById(id as string)
        setPublication(res.data)
      } catch {
        setPublication(null)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id, initialPublication])

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }
  if (!publication) {
    return <div className="flex justify-center items-center min-h-screen"><p className="text-muted-foreground">Publication not found</p></div>
  }

  return (
    <>
      <Seo
        title={`${publication.title} | CVAR Lab`}
        description={publication.abstract || undefined}
        type="article"
        publishedTime={publication.publishedDate}
        jsonLd={[{
          "@context": "https://schema.org",
          "@type": "ScholarlyArticle",
          headline: publication.title,
          abstract: publication.abstract || undefined,
          author: publication.authors
            ? publication.authors.split(",").map((name) => ({ "@type": "Person", name: name.trim() }))
            : undefined,
          datePublished: publication.publishedDate,
          isPartOf: publication.conference
            ? { "@type": "Event", name: publication.conference }
            : undefined,
          url: `${SITE_URL}/publication/${publication.slug || publication.id}`,
        },
        breadcrumbJsonLd([
          { name: "Home", url: SITE_URL },
          { name: "Publications", url: `${SITE_URL}/publication/international` },
          { name: publication.title, url: `${SITE_URL}/publication/${publication.slug || publication.id}` },
        ]),
      ]}
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Title & Conference */}
          <div className="bg-background rounded-2xl shadow-lg border p-6">
            <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">{publication.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-2">
              <div className="flex items-center gap-1">
                <FiBookOpen className="h-4 w-4" />
                <span>{publication.conferenceFullName || publication.conference}</span>
                {publication.conferenceYear && <span>({publication.conferenceYear})</span>}
              </div>
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                {publication.publicationTypeName}
              </span>
              {publication.publishedDate && (
                <div className="flex items-center gap-1">
                  <FiCalendar className="h-4 w-4" />
                  <span>{format(new Date(publication.publishedDate), 'dd MMM yyyy')}</span>
                </div>
              )}
            </div>
            {/* DOI & URL */}
            <div className="flex flex-wrap gap-4 mb-2">
              {publication.doi && (
                <a href={publication.doi.startsWith('http') ? publication.doi : `https://doi.org/${publication.doi}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  DOI <FiExternalLink className="h-4 w-4" />
                </a>
              )}
              {publication.url && (
                <a href={publication.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                  Full Text <FiExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
            {/* Keywords */}
            {publication.keywords && publication.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {publication.keywords.map((kw, i) => (
                  <span key={i} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">{kw}</span>
                ))}
              </div>
            )}
            {/* Abstract */}
            {publication.abstract && (
              <div className="mt-4">
                <h2 className="font-semibold mb-1">Abstract</h2>
                <p className="text-sm text-foreground whitespace-pre-line">{publication.abstract}</p>
              </div>
            )}
          </div>

          {/* Authors Section */}
          <div className="bg-background rounded-xl border shadow-sm p-4">
            <h2 className="text-lg font-semibold mb-4">Authors</h2>
            <div className="flex flex-col gap-4">
              {publication.authorsDetail && publication.authorsDetail.length > 0 ? (
                publication.authorsDetail
                  .sort((a, b) => a.authorOrder - b.authorOrder)
                  .map(author => (
                    <div key={author.memberId} className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/40 transition cursor-pointer" onClick={() => router.push(`/member/${author.memberId}`)}>
                      <UserAvatar
                        src={author.profileImageUrl}
                        name={author.fullName}
                        className="h-14 w-14 border-2 border-primary/30"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-base text-foreground">{author.fullName}</span>
                          <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">{author.memberType}</span>
                          <span className="text-xs text-muted-foreground">Order: {author.authorOrder}</span>
                          {author.isCorrespondingAuthor && <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Corresponding</span>}
                          {author.isEqualContribution && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">Equal Contribution</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">{author.email}</div>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="text-center text-muted-foreground py-4">No authors found</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getServerSideProps: GetServerSideProps = async ({ params, res }) => {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  const id = typeof params?.id === "string" ? params.id : "";
  if (!id) return { notFound: true };

  try {
    const response = await fetch(`${API_BASE}/publication/${id}`, {
      headers: { Accept: "application/json" },
    });

    if (response.status === 404) return { notFound: true };
    if (!response.ok) return { props: { initialPublication: null } };

    const json = await response.json();
    const data = json?.data;
    if (!data) return { notFound: true };

    if (GUID_RE.test(id) && data.slug) {
      return { redirect: { destination: `/publication/${data.slug}`, permanent: true } };
    }

    return { props: { initialPublication: data } };
  } catch {
    return { props: { initialPublication: null } };
  }
};
