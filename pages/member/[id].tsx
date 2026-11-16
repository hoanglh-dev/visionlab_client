import React, { useEffect, useState } from 'react'
import { getMemberById } from '@/pages/api/member'
import type { GetServerSideProps } from "next";
import Seo, { SITE_URL } from "@/components/Seo";
import { breadcrumbJsonLd } from "@/lib/breadcrumbs";
import UserAvatar from "@/components/ui/UserAvatar";
import { useRouter } from 'next/router'
import Image from 'next/image'
import { format } from 'date-fns'
import { FiCalendar, FiMail, FiBookOpen, FiExternalLink } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface MemberDetailDto {
  id: string
  slug?: string | null
  fullName: string
  email: string
  memberType: string
  researchInterests: string
  profileImageUrl: string
  createdAt?: string
  updatedAt?: string
  faculty?: FacultyDetailsDto
  student?: StudentDetailsDto
  alumnus?: AlumnusDetailsDto
  publications: PublicationAuthorDto[]
  news: NewsDto[]
}

interface FacultyDetailsDto {
  title: string
  department: string
  university: string
  address: string
  phone: string
  fax: string
  scholarProfileUrl: string
}

interface StudentDetailsDto {
  studentType: string
  education: string
  currentUniversity: string
  department: string
}

interface AlumnusDetailsDto {
  graduationType: string
  graduationDate?: string
  currentAffiliation: string
  education: string
}

interface PublicationAuthorDto {
  id: string
  title: string
  authors: string
  conference: string
  conferenceYear?: number
  publicationTypeName: string
  publishedDate?: string
  authorOrder: number
  isCorrespondingAuthor: boolean
  isEqualContribution: boolean
  keywords: string[]
}

interface NewsDto {
  id: string
  title: string
  shortDescription: string
  publishedDate: string
  category: string
  imageUrl: string
}

function MemberDetailPage({ initialMember }: { initialMember: MemberDetailDto | null }) {
  const router = useRouter()
  const { id } = router.query
  const [member, setMember] = useState<MemberDetailDto | null>(initialMember)
  const [loading, setLoading] = useState(!initialMember)

  useEffect(() => {
    if (initialMember && (initialMember.id === id || initialMember.slug === id)) {
      return
    }

    const fetchMember = async () => {
      if (!id) return
      try {
        const response = await getMemberById(id as string)
        setMember(response.data.data)
      } catch (error) {
        console.error('Error fetching member:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMember()
  }, [id, initialMember])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!member) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-muted-foreground">Member not found</p>
      </div>
    )
  }

  const renderMemberTypeDetails = () => {
    switch (member.memberType) {
      case 'Faculty':
        return member.faculty && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-2">Academic Information</div>
                <p className="text-sm">{member.faculty.title}</p>
                <p className="text-sm">{member.faculty.department}</p>
                <p className="text-sm">{member.faculty.university}</p>
              </div>
              <div>
                <div className="font-semibold mb-2">Contact Information</div>
                <p className="text-sm">{member.faculty.address}</p>
                <p className="text-sm">Phone: {member.faculty.phone}</p>
                <p className="text-sm">Fax: {member.faculty.fax}</p>
                {member.faculty.scholarProfileUrl && (
                  <a 
                    href={member.faculty.scholarProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Google Scholar Profile <FiExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )
      case 'Student':
        return member.student && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-2">Academic Information</div>
                <p className="text-sm">{member.student.studentType}</p>
                <p className="text-sm">{member.student.education}</p>
                <p className="text-sm">{member.student.department}</p>
                <p className="text-sm">{member.student.currentUniversity}</p>
              </div>
            </div>
          </div>
        )
      case 'Alumnus':
        return member.alumnus && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold mb-2">Academic Information</div>
                <p className="text-sm">{member.alumnus.graduationType}</p>
                <p className="text-sm">{member.alumnus.education}</p>
                {member.alumnus.graduationDate && (
                  <p className="text-sm">
                    Graduated: {format(new Date(member.alumnus.graduationDate), 'dd MMM yyyy')}
                  </p>
                )}
              </div>
              <div>
                <div className="font-semibold mb-2">Current Information</div>
                <p className="text-sm">{member.alumnus.currentAffiliation}</p>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  const renderPublicationCard = (publication: PublicationAuthorDto) => (
    <Card key={publication.id} className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg">{publication.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{publication.authors}</p>
          <div className="flex items-center gap-2 text-sm">
            <FiBookOpen className="h-4 w-4" />
            <span>{publication.conference}</span>
            {publication.conferenceYear && <span>({publication.conferenceYear})</span>}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <FiCalendar className="h-4 w-4" />
            <span>{publication.publishedDate && format(new Date(publication.publishedDate), 'dd MMM yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Author Order: {publication.authorOrder}</span>
            {publication.isCorrespondingAuthor && (
              <span className="text-primary">Corresponding Author</span>
            )}
            {publication.isEqualContribution && (
              <span className="text-primary">Equal Contribution</span>
            )}
          </div>
          {publication.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {publication.keywords.map((keyword, index) => (
                <span key={index} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  const renderNewsCard = (news: NewsDto) => (
    <Card key={news.id} className="mb-4">
      <CardContent className="flex gap-4 pt-6">
        {news.imageUrl && (
          <div className="relative w-32 h-24 rounded-md overflow-hidden">
            <Image
              src={news.imageUrl}
              alt={news.title}
              fill
              sizes="128px"
              className="object-cover"
            />
          </div>
        )}
        <div className="flex-1">
          <div className="font-semibold">{news.title}</div>
          <p className="text-sm text-muted-foreground mt-1">{news.shortDescription}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <FiCalendar className="h-4 w-4" />
              <span>{format(new Date(news.publishedDate), 'dd MMM yyyy')}</span>
            </div>
            <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
              {news.category}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <>
      <Seo
        title={`${member.fullName} | CVAR Lab`}
        description={
          member.researchInterests ||
          `${member.fullName} — ${member.memberType} at CVAR Lab.`
        }
        image={member.profileImageUrl || undefined}
        jsonLd={[{
          "@context": "https://schema.org",
          "@type": "Person",
          name: member.fullName,
          alternateName: member.fullName || undefined,
          description: member.researchInterests || undefined,
          image: member.profileImageUrl ? [member.profileImageUrl] : undefined,
          url: `${SITE_URL}/member/${member.slug || member.id}`,
          jobTitle:
            member.memberType === "Faculty"
              ? "Faculty member and researcher, CVAR Lab"
              : member.memberType === "Student"
                ? "Student researcher, CVAR Lab"
                : "Alumnus, CVAR Lab",
          affiliation: { "@id": `${SITE_URL}/#organization` },
          worksFor: { "@id": `${SITE_URL}/#organization` },
          sameAs: member.faculty?.scholarProfileUrl
            ? [member.faculty.scholarProfileUrl]
            : undefined,
          knowsAbout: member.researchInterests
            ? member.researchInterests.split(",").map((item) => item.trim()).filter(Boolean)
            : undefined,
        },
        breadcrumbJsonLd([
          { name: "Home", url: SITE_URL },
          { name: "Members", url: `${SITE_URL}/member/faculty` },
          { name: member.fullName, url: `${SITE_URL}/member/${member.slug || member.id}` },
        ]),
      ]}
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Profile Card */}
          <div className="bg-background rounded-2xl shadow-lg border flex flex-col md:flex-row items-center md:items-start gap-8 p-6">
            <UserAvatar
              src={member.profileImageUrl}
              name={member.fullName}
              className="h-40 w-40 shrink-0 border-4 border-primary/30 shadow-md"
              textClassName="text-4xl"
            />
            <div className="flex-1 w-full">
              <h1 className="text-3xl font-bold mb-2 text-primary flex items-center gap-2">
                {member.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <FiMail className="h-4 w-4" />
                  <span>{member.email}</span>
                </div>
                <span className="px-2 py-1 bg-primary/10 text-primary text-sm rounded-full">
                  {member.memberType == 'Faculty' ? 'Supervisor/Mentor' : member.memberType == 'Student' ? 'Student' : 'Alumnus'}
                </span>
              </div>
              {member.researchInterests && (
                <div className="mb-4">
                  <span className="font-semibold text-foreground">Research interests:</span>
                  <span className="ml-2 text-muted-foreground">{member.researchInterests}</span>
                </div>
              )}
              <div className="space-y-2">
                {renderMemberTypeDetails()}
              </div>
              <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
                {member.createdAt && (
                  <span>Joined: {format(new Date(member.createdAt), 'dd MMM yyyy')}</span>
                )}
                {member.updatedAt && (
                  <span>Updated: {format(new Date(member.updatedAt), 'dd MMM yyyy')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Publications Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FiBookOpen className="h-5 w-5 text-primary" /> Publications
              <span className="ml-2 text-muted-foreground font-normal">({member.publications?.length || 0})</span>
            </h2>
            <div className="bg-background rounded-xl border shadow-sm p-4">
              {member.publications?.length > 0 ? (
                member.publications.map(renderPublicationCard)
              ) : (
                <p className="text-center text-muted-foreground py-8">No publications found</p>
              )}
            </div>
          </section>

          {/* News Section */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FiCalendar className="h-5 w-5 text-primary" /> News
              <span className="ml-2 text-muted-foreground font-normal">({member.news?.length || 0})</span>
            </h2>
            <div className="bg-background rounded-xl border shadow-sm p-4">
              {member.news?.length > 0 ? (
                member.news.map(renderNewsCard)
              ) : (
                <p className="text-center text-muted-foreground py-8">No news found</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

export default MemberDetailPage

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.visionlab.ai.vn/api";
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getServerSideProps: GetServerSideProps = async ({ params, res }) => {
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  const id = typeof params?.id === "string" ? params.id : "";
  if (!id) return { notFound: true };

  try {
    const response = await fetch(`${API_BASE}/member/${id}`, {
      headers: { Accept: "application/json" },
    });

    if (response.status === 404) return { notFound: true };
    if (!response.ok) return { props: { initialMember: null } };

    const json = await response.json();
    const data = json?.data;
    if (!data) return { notFound: true };

    if (GUID_RE.test(id) && data.slug) {
      return { redirect: { destination: `/member/${data.slug}`, permanent: true } };
    }

    return { props: { initialMember: data } };
  } catch {
    return { props: { initialMember: null } };
  }
};
