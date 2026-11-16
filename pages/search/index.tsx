import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Seo from "@/components/Seo";
import Image from 'next/image';
import { format } from 'date-fns';
import { FiCalendar, FiMapPin, FiUser, FiBookOpen } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// TypeScript interfaces
interface SearchResultDto {
  publications: PublicationSearchResult[];
  members: MemberSearchResult[];
  news: NewsSearchResult[];
}

interface PublicationSearchResult {
  id: string;
  title: string;
  authors: string;
  conference: string;
  conferenceYear?: number;
  publicationTypeName: string;
  publishedDate?: string;
  keywords: string[];
}

interface MemberSearchResult {
  id: string;
  fullName: string;
  email: string;
  memberType: string;
  researchInterests: string;
  profileImageUrl: string;
  faculty?: FacultyDetails;
  student?: StudentDetails;
  alumnus?: AlumnusDetails;
}

interface FacultyDetails {
  title: string;
  department: string;
  university: string;
  address: string;
  phone: string;
  fax: string;
  scholarProfileUrl: string;
}

interface StudentDetails {
  studentType: string;
  education: string;
  currentUniversity: string;
  department: string;
}

interface AlumnusDetails {
  graduationType: string;
  graduationDate?: string;
  currentAffiliation: string;
  education: string;
}

interface NewsSearchResult {
  id: string;
  title: string;
  content: string;
  shortDescription: string;
  authorId?: string;
  authorName: string;
  publishedDate: string;
  category: string;
  eventDate?: string;
  eventLocation: string;
  imageUrl: string;
  commentsCount?: number;
  createdAt?: string;
  updatedAt?: string;
  categories: string[];
}

const SearchPage = () => {
  const router = useRouter();
  const { q } = router.query;
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<SearchResultDto>({
    publications: [],
    members: [],
    news: []
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (q) {
      setSearchQuery(q as string);
      performSearch(q as string);
    }
  }, [q]);

  const performSearch = async (query: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      // Ensure we have valid arrays even if the response data is null/undefined
      setResults({
        publications: data?.data?.publications || [],
        members: data?.data?.members || [],
        news: data?.data?.news || []
      });
    } catch (error) {
      console.error('Error performing search:', error);
      // Reset results on error
      setResults({
        publications: [],
        members: [],
        news: []
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push({
      pathname: '/search',
      query: { q: searchQuery }
    });
  };

  const handlePublicationClick = (id: string) => {
    router.push(`/publication/${id}`);
  };

  const handleMemberClick = (id: string) => {
    router.push(`/member/${id}`);
  };

  const handleNewsClick = (id: string) => {
    router.push(`/news/${id}`);
  };

  const renderPublicationCard = (publication: PublicationSearchResult) => (
    <Card 
      key={publication.id} 
      className="mb-4 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={() => handlePublicationClick(publication.id)}
    >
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
  );

  const renderMemberCard = (member: MemberSearchResult) => (
    <Card 
      key={member.id} 
      className="mb-4 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={() => handleMemberClick(member.id)}
    >
      <CardContent className="flex items-start gap-4 pt-6">
        <div className="relative w-16 h-16 rounded-full overflow-hidden">
          <Image
            src={member.profileImageUrl || '/placeholder.png'}
            alt={member.fullName}
            fill
            className="object-cover"
            sizes="64px"
          />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">{member.fullName}</h3>
          <p className="text-sm text-muted-foreground">{member.email}</p>
          <p className="text-sm mt-1">{member.researchInterests}</p>
          {member.faculty && (
            <div className="mt-2 text-sm">
              <p>{member.faculty.title}</p>
              <p>{member.faculty.department}</p>
              <p>{member.faculty.university}</p>
            </div>
          )}
          {member.student && (
            <div className="mt-2 text-sm">
              <p>{member.student.studentType}</p>
              <p>{member.student.department}</p>
              <p>{member.student.currentUniversity}</p>
            </div>
          )}
          {member.alumnus && (
            <div className="mt-2 text-sm">
              <p>{member.alumnus.graduationType}</p>
              <p>{member.alumnus.currentAffiliation}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const renderNewsCard = (news: NewsSearchResult) => (
    <Card 
      key={news.id} 
      className="mb-4 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={() => handleNewsClick(news.id)}
    >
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
          <h3 className="font-semibold">{news.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{news.shortDescription}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <FiUser className="h-4 w-4" />
              <span>{news.authorName}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiCalendar className="h-4 w-4" />
              <span>{format(new Date(news.publishedDate), 'dd MMM yyyy')}</span>
            </div>
            {news.eventLocation && (
              <div className="flex items-center gap-1">
                <FiMapPin className="h-4 w-4" />
                <span>{news.eventLocation}</span>
              </div>
            )}
          </div>
          {news.categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {news.categories.map((category, index) => (
                <span key={index} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                  {category}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <Seo title="Search | CVAR Lab" noIndex />
      <div className="container mx-auto px-2 sm:px-4 py-8">
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
          <Input
            type="search"
            placeholder="Search publications, members, news..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </form>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Responsive Tabs */}
            <div className="flex gap-2 sm:gap-4 border-b overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-primary/30">
              <button
                onClick={() => setActiveTab('all')}
                className={`pb-2 px-4 whitespace-nowrap ${activeTab === 'all' ? 'border-b-2 border-primary text-primary font-semibold' : 'text-muted-foreground'}`}
              >
                All
                <span className="ml-2 text-sm">({results?.publications?.length + results?.members?.length + results?.news?.length || 0})</span>
              </button>
              <button
                onClick={() => setActiveTab('publications')}
                className={`pb-2 px-4 whitespace-nowrap ${activeTab === 'publications' ? 'border-b-2 border-primary text-primary font-semibold' : 'text-muted-foreground'}`}
              >
                Publications
                <span className="ml-2 text-sm">({results?.publications?.length || 0})</span>
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`pb-2 px-4 whitespace-nowrap ${activeTab === 'members' ? 'border-b-2 border-primary text-primary font-semibold' : 'text-muted-foreground'}`}
              >
                Members
                <span className="ml-2 text-sm">({results?.members?.length || 0})</span>
              </button>
              <button
                onClick={() => setActiveTab('news')}
                className={`pb-2 px-4 whitespace-nowrap ${activeTab === 'news' ? 'border-b-2 border-primary text-primary font-semibold' : 'text-muted-foreground'}`}
              >
                News
                <span className="ml-2 text-sm">({results?.news?.length || 0})</span>
              </button>
            </div>

            {activeTab === 'all' && (
              <div className="space-y-10">
                {results?.publications?.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Publications</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.publications.map(renderPublicationCard)}
                    </div>
                  </div>
                )}
                {results?.members?.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Members</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.members.map(renderMemberCard)}
                    </div>
                  </div>
                )}
                {results?.news?.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-bold mb-4">News</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.news.map(renderNewsCard)}
                    </div>
                  </div>
                )}
                {(!results?.publications?.length && 
                  !results?.members?.length && 
                  !results?.news?.length) && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No results found</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'publications' && (
              <div>
                {results?.publications?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.publications.map(renderPublicationCard)}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No publications found</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'members' && (
              <div>
                {results?.members?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.members.map(renderMemberCard)}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No members found</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'news' && (
              <div>
                {results?.news?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.news.map(renderNewsCard)}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No news found</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default SearchPage;
