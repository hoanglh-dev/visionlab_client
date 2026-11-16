import Seo from "@/components/Seo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getNews } from "@/pages/api/news";
import { getPublicationsByTypeName } from "@/pages/api/publication";
import { getAllMembers } from "@/pages/api/member";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiUsers,
  FiBookOpen,
  FiAward,
  FiCalendar,
  FiMapPin,
  FiExternalLink,
} from "react-icons/fi";
import { useRouter } from "next/router";
import { Badge } from "@/components/ui/badge";

interface Publication {
  id: string;
  slug?: string | null;
  title: string;
  authors: string;
  conference: string;
  conferenceYear: number;
  publishedDate: string;
  abstract: string;
  paperUrl: string;
  codeUrl: string;
  authorDetails: {
    memberId: string;
    fullName: string;
    email: string;
    authorOrder: number;
    isCorrespondingAuthor: boolean;
  }[];
  keywords: string[];
  conferenceFullName?: string;
  publicationTypeName: string;
}

interface PublicationsByYear {
  key: number;
  value: Publication[];
}

interface Member {
  id: string;
  fullName: string;
  email: string;
  researchInterests: string;
  profileImageUrl: string;
  memberType: string;
  studentDetails?: {
    studentType: string;
    education: string;
    currentUniversity: string;
    department: string;
  };
  facultyDetails?: {
    title: string;
    department: string;
    university: string;
    phone?: string;
    address?: string;
    scholarProfileUrl?: string;
  };
}

export default function HomePage() {
  const [latestNews, setLatestNews] = useState([]);
  const [publications, setPublications] = useState<PublicationsByYear[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [stats, setStats] = useState({
    publications: 0,
    members: 0,
    news: 0,
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newsRes, publicationsRes, membersRes] = await Promise.all([
          getNews(),
          getPublicationsByTypeName(),
          getAllMembers(),
        ]);

        // Lấy 3 tin tức mới nhất
        if (newsRes?.data?.data) {
          setLatestNews(newsRes.data.data.slice(0, 3));
        }

        // Lấy publications và sắp xếp theo năm (new grouped-by-year response)
        if (publicationsRes?.isSuccess && publicationsRes.data) {
          // publicationsRes.data is an array of { key: year, value: { [type]: Publication[] } }
          const allPublications: Publication[] = [];
          const typeSet = new Set<string>();
          publicationsRes.data.forEach((yearGroup) => {
            const year = yearGroup.key;
            const yearPublications = yearGroup.value;
            Object.entries(yearPublications).forEach(([typeName, pubs]) => {
              typeSet.add(typeName);
              if (Array.isArray(pubs)) {
                pubs.forEach((pub) => {
                  allPublications.push({
                    ...pub,
                    publicationTypeName: typeName,
                    conferenceYear: year,
                  });
                });
              }
            });
          });

          // Nhóm publications theo năm
          const publicationsByYear = allPublications.reduce((acc, pub) => {
            const year =
              pub.conferenceYear || new Date(pub.publishedDate).getFullYear();
            if (!acc[year]) {
              acc[year] = [];
            }
            acc[year].push(pub);
            return acc;
          }, {} as Record<number, Publication[]>);

          // Chuyển đổi thành mảng và sắp xếp theo năm giảm dần
          const sortedPublications = Object.entries(publicationsByYear)
            .map(([year, pubs]) => ({
              key: parseInt(year),
              value: pubs.sort(
                (a, b) =>
                  new Date(b.publishedDate).getTime() -
                  new Date(a.publishedDate).getTime()
              ),
            }))
            .sort((a, b) => b.key - a.key);

          setPublications(sortedPublications);
          setStats((prev) => ({
            ...prev,
            publications: allPublications.length,
          }));
        }

        // Lấy members
        if (membersRes?.data?.data) {
          setMembers(membersRes.data.data);
          setStats((prev) => ({
            ...prev,
            members: membersRes.data.data.filter(
              (member: Member) =>
                member.memberType === "Student" ||
                member.memberType === "Faculty"
            ).length,
            news: newsRes.data.data.length || 0,
          }));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <>
      <Seo
        title="CVAR Lab - Computer Vision and AI Research"
        description="CVAR Lab (Computer Vision and AI Research Group) at FPT University: research, publications, products, members and news in computer vision and artificial intelligence."
        jsonLd={[{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "CVAR Lab",
          alternateName: "Computer Vision and AI Research Group",
          url: "https://visionlab.ai.vn",
          logo: "https://visionlab.ai.vn/og-default.jpg",
          description:
            "CVAR Lab conducts cutting-edge research in computer vision, machine learning and artificial intelligence.",
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "CVAR Lab",
          url: "https://visionlab.ai.vn",
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://visionlab.ai.vn/search?q={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
        },
      ]}
      />

      <main className="min-h-screen">
        {/* Hero Section with Parallax Effect */}
        <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-primary/5 to-background">
          <div className="absolute inset-0 z-0">
            <Image
              src="/hero.webp"
              alt="Research Lab Background"
              fill
              sizes="100vw"
              className="object-cover opacity-30"
              priority
            />
          </div>

          <motion.div
            className="container mx-auto px-4 relative z-10 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="mb-6 text-5xl font-bold tracking-tighter md:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/80">
              Computer Vision and AI Research Lab
            </h1>
            <p className="mb-8 max-w-[800px] mx-auto text-lg text-muted-foreground/90 md:text-xl backdrop-blur-sm py-4">
              The CVAR Lab conducts cutting-edge research in computer vision,
              machine learning, and artificial intelligence. Our work spans from
              theoretical foundations to practical applications in real-world
              scenarios.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="bg-primary hover:bg-primary/90"
              >
                <Link href="/publication" className="gap-2">
                  Explore Our Publications
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </section>

        {/* Latest News Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl mb-4">
                Latest News
              </h2>
              <p className="text-muted-foreground max-w-[600px] mx-auto">
                Stay updated with the latest developments and achievements from
                our lab
              </p>
            </motion.div>

              {loading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                  {Array(3)
                    .fill(0)
                    .map((_, i) => (
                      <Card key={i} className="animate-pulse">
                        <div className="h-48 bg-muted rounded-t-lg"></div>
                        <CardHeader>
                          <div className="h-6 bg-muted rounded w-3/4"></div>
                          <div className="h-4 bg-muted rounded w-1/4 mt-2"></div>
                        </CardHeader>
                        <CardContent>
                          <div className="h-4 bg-muted rounded w-full"></div>
                          <div className="h-4 bg-muted rounded w-5/6 mt-2"></div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              ) : (
                <motion.div
                  className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8"
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  {latestNews.map((news) => (
                    <motion.div key={news.id} variants={itemVariants}>
                      <Card
                        className="h-full hover:shadow-lg transition-shadow overflow-hidden group cursor-pointer"
                        onClick={() => router.push(`/news/${news.slug || news.id}`)}
                      >
                        <div className="relative h-48 overflow-hidden">
                          <Image
                            src={news.imageUrl || "/placeholder.png"}
                            alt={news.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {news.category && (
                            <span className="absolute top-4 right-4 bg-primary/90 text-white px-3 py-1 rounded-full text-sm">
                              {news.category}
                            </span>
                          )}
                        </div>
                        <CardHeader>
                          <div className="flex flex-col gap-2 text-sm text-muted-foreground mb-2">
                            <div className="flex items-center gap-2">
                              <FiCalendar className="h-4 w-4" />
                              <time dateTime={news.eventDate || news.createdAt}>
                                {new Date(
                                  news.eventDate || news.createdAt
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </time>
                            </div>
                            {news.eventLocation && (
                              <div className="flex items-center gap-2">
                                <FiMapPin className="h-4 w-4" />
                                <span>{news.eventLocation}</span>
                              </div>
                            )}
                          </div>
                          <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                            <Link href={`/news/${news.slug || news.id}`}>{news.title}</Link>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground line-clamp-3">
                            {news.content}
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}

            <div className="flex justify-center">
              <Button asChild variant="outline" size="lg">
                <Link href="/news" className="gap-2">
                  View All News
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Research Description Section */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="max-w-4xl mx-auto"
            >
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-6">
                  <h2 className="text-3xl font-bold tracking-tight">
                    Our Research Focus
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Computer Vision and AI Research Lab conducts innovative
                    research at the intersection of Computer Vision, Machine
                    Learning, Deep Learning, Natural Language Processing (NLP),
                    and Intelligent Transportation Systems (ITS). Our work
                    focuses on enabling machines to see, understand, and
                    interact with the world through advanced algorithms and
                    data-driven models.
                  </p>
                </div>
                <div className="space-y-6">
                  <h2 className="text-3xl font-bold tracking-tight">
                    Our Impact
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We develop practical and theoretical solutions in areas such
                    as image and video analysis, object recognition, language
                    understanding, and smart mobility. By combining expertise
                    across disciplines, we aim to drive forward intelligent
                    technologies that impact real-world applications in
                    transportation, automation, and human-AI interaction.
                  </p>
                </div>
              </div>
              <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="p-6 rounded-lg bg-muted/50 text-center">
                  <h3 className="font-semibold mb-2">Computer Vision</h3>
                  <p className="text-sm text-muted-foreground">
                    Advanced image and video analysis
                  </p>
                </div>
                <div className="p-6 rounded-lg bg-muted/50 text-center">
                  <h3 className="font-semibold mb-2">Machine Learning</h3>
                  <p className="text-sm text-muted-foreground">
                    Deep learning and AI algorithms
                  </p>
                </div>
                <div className="p-6 rounded-lg bg-muted/50 text-center">
                  <h3 className="font-semibold mb-2">NLP</h3>
                  <p className="text-sm text-muted-foreground">
                    Language understanding and processing
                  </p>
                </div>
                <div className="p-6 rounded-lg bg-muted/50 text-center">
                  <h3 className="font-semibold mb-2">ITS</h3>
                  <p className="text-sm text-muted-foreground">
                    Intelligent transportation systems
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div
                variants={itemVariants}
                className="text-center p-4 md:p-6 rounded-lg bg-background/50 backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 text-primary">
                  <FiBookOpen className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <h3 className="text-2xl md:text-4xl font-bold mb-2">
                  {stats.publications}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Publications
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="text-center p-4 md:p-6 rounded-lg bg-background/50 backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 text-primary">
                  <FiUsers className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <h3 className="text-2xl md:text-4xl font-bold mb-2">
                  {stats.members}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Current Lab Members
                </p>
              </motion.div>
              <motion.div
                variants={itemVariants}
                className="text-center p-4 md:p-6 rounded-lg bg-background/50 backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 text-primary">
                  <FiUsers className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <h3 className="text-2xl md:text-4xl font-bold mb-2">
                  {
                    members.filter((member) => member.memberType === "Alumni")
                      .length
                  }
                </h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  Alumni
                </p>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="text-center p-4 md:p-6 rounded-lg bg-background/50 backdrop-blur-sm"
              >
                <div className="mb-4 inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/10 text-primary">
                  <FiAward className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <h3 className="text-2xl md:text-4xl font-bold mb-2">
                  {stats.news}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground">
                  News & Updates
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Research Areas Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl mb-4">
                Research Areas
              </h2>
              <p className="text-muted-foreground max-w-[600px] mx-auto">
                Our lab focuses on advancing the state-of-the-art in several key
                areas of computer vision and AI
              </p>
            </motion.div>

            <motion.div
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div variants={itemVariants}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle>Computer Vision</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      Advanced research in object detection, image segmentation,
                      and visual recognition systems. Developing cutting-edge
                      algorithms for real-world applications.
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle>Machine Learning</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      Innovative approaches in deep learning, reinforcement
                      learning, and transfer learning. Pushing boundaries in
                      neural network architectures and training methodologies.
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle>AI Applications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      Practical implementations in healthcare, autonomous
                      systems, and robotics. Bridging the gap between
                      theoretical research and real-world solutions.
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Latest Publications Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl mb-4">
                Latest Publications
              </h2>
              <p className="text-muted-foreground max-w-[600px] mx-auto">
                Our recent research contributions and academic publications
              </p>
            </motion.div>

            {/* Publication Type Filter */}

            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                {Array(3)
                  .fill(0)
                  .map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardHeader>
                        <div className="h-6 bg-muted rounded w-3/4"></div>
                        <div className="h-4 bg-muted rounded w-1/4 mt-2"></div>
                      </CardHeader>
                      <CardContent>
                        <div className="h-4 bg-muted rounded w-full"></div>
                        <div className="h-4 bg-muted rounded w-5/6 mt-2"></div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : publications && publications.length > 0 ? (
              <motion.div
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {publications[0].value.slice(0, 3).map((pub: Publication) => (
                  <motion.div key={pub.id} variants={itemVariants}>
                    <Card
                      className="h-full hover:shadow-lg transition-shadow overflow-hidden group cursor-pointer"
                      onClick={() => router.push(`/publication/${pub.slug || pub.id}`)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-lg text-primary line-clamp-2">
                            <Link href={`/publication/${pub.slug || pub.id}`}>{pub.title}</Link>
                          </CardTitle>
                          <div className="flex flex-col items-end gap-2">
                            <Badge
                              variant="outline"
                              className="bg-primary/5 text-primary whitespace-nowrap"
                            >
                              {pub.conferenceYear}
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="whitespace-nowrap text-xs"
                            >
                              {pub.publicationTypeName}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-0">
                        <div className="flex items-start gap-2">
                          <FiUsers className="mt-1 flex-shrink-0 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {pub.authorDetails
                                ?.map((author) => author.fullName)
                                .join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <FiCalendar className="flex-shrink-0 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {pub.conferenceFullName || pub.conference}
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {pub.abstract}
                        </p>

                        <div className="flex flex-wrap gap-3 pt-2">
                          {pub.paperUrl && pub.paperUrl !== "https://" && (
                            <a
                              href={pub.paperUrl}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 hover:underline"
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <FiExternalLink className="h-4 w-4" />
                              Paper
                            </a>
                          )}
                        </div>

                        {pub.keywords && pub.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {pub.keywords.slice(0, 3).map((keyword, index) => (
                              <Badge
                                key={index}
                                variant="secondary"
                                className="text-xs font-normal"
                              >
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="col-span-3 text-center py-10">
                <p className="text-muted-foreground">No publications found</p>
              </div>
            )}

            <div className="flex justify-center">
              <Button asChild variant="outline" size="lg">
                <Link href="/publication" className="gap-2">
                  View All Publications
                  <FiArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Lab Members Section with Infinite Scroll */}
        <section className="py-20 bg-muted/30 overflow-hidden">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl mb-4">
                Lab Members
              </h2>
              <p className="text-muted-foreground max-w-[600px] mx-auto">
                Meet our talented researchers and students
              </p>
            </motion.div>
            {members
              .filter((member) => member.memberType === "Faculty")
              .map((faculty) => (
                <motion.div
                  key={faculty.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="max-w-4xl mx-auto mb-16"
                >
                  <Card className="overflow-hidden border border-primary/10 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-background to-muted/20">
                    <div className="grid md:grid-cols-2">
                      <div className="relative h-[500px] group">
                        <div className="relative h-full w-full overflow-hidden bg-muted/10">
                          <Image
                            src={
                              faculty.profileImageUrl ||
                              "/placeholder.png"
                            }
                            alt={faculty.fullName}
                            className="object-contain transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            fill
                            priority
                            style={{ objectPosition: "center" }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        </div>
                      </div>
                      <div className="p-8 flex flex-col justify-center space-y-6">
                        <div className="space-y-3">
                          <motion.h3
                            className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent"
                            whileHover={{ scale: 1.02 }}
                            transition={{ duration: 0.2 }}
                          >
                            {faculty.fullName}
                          </motion.h3>
                          <div className="flex flex-wrap items-center gap-3 text-base">
                            <Badge
                              variant="secondary"
                              className="px-3 py-1 text-sm font-medium"
                            >
                              {faculty.facultyDetails?.title}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="px-3 py-1 text-sm font-medium"
                            >
                              {faculty.facultyDetails?.department}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground text-sm font-medium">
                            {faculty.facultyDetails?.university}
                          </p>
                        </div>

                        <div className="space-y-6">
                          <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-primary/90">
                              Research Interests
                            </h4>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                              {faculty.researchInterests}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-3">
                              <h4 className="text-lg font-semibold text-primary/90">
                                Contact
                              </h4>
                              <div className="space-y-2 text-sm">
                                <motion.a
                                  href={`mailto:${faculty.email}`}
                                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                                  whileHover={{ x: 5 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <span className="text-primary">Email:</span>
                                  {faculty.email}
                                </motion.a>
                                {faculty.facultyDetails?.phone && (
                                  <motion.p
                                    className="flex items-center gap-2 text-muted-foreground"
                                    whileHover={{ x: 5 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <span className="text-primary">Phone:</span>
                                    {faculty.facultyDetails.phone}
                                  </motion.p>
                                )}
                                {faculty.facultyDetails?.address && (
                                  <motion.p
                                    className="flex items-center gap-2 text-muted-foreground"
                                    whileHover={{ x: 5 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <span className="text-primary">
                                      Address:
                                    </span>
                                    {faculty.facultyDetails.address}
                                  </motion.p>
                                )}
                              </div>
                            </div>
                            <div className="space-y-3">
                              <h4 className="text-lg font-semibold text-primary/90">
                                Links
                              </h4>
                              <div className="space-y-2">
                                {faculty.facultyDetails?.scholarProfileUrl && (
                                  <motion.a
                                    href={
                                      faculty.facultyDetails.scholarProfileUrl
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 hover:underline transition-colors"
                                    whileHover={{ x: 5 }}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <FiExternalLink className="h-4 w-4" />
                                    Google Scholar Profile
                                  </motion.a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}

            {/* First row - slides left */}
            <div className="relative w-full overflow-hidden mb-8">
              <div className="flex animate-slide-left">
                {members
                  .filter(
                    (member) =>
                      member.memberType !== "Other" &&
                      member.memberType !== "Faculty"
                  )
                  .slice(
                    0,
                    Math.ceil(
                      members.filter((member) => member.memberType !== "Other")
                        .length / 2
                    )
                  )
                  .map((member, index) => (
                    <div
                      key={`left-${member.id}-${index}`}
                      className="flex-shrink-0 w-64 mx-4"
                    >
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <div className="relative h-72 w-full overflow-hidden bg-muted/20">
                          <Image
                            src={
                              member.profileImageUrl ||
                              "/placeholder.png"
                            }
                            alt={member.fullName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        </div>
                        <CardHeader className="p-4 text-center">
                          <CardTitle className="text-lg">
                            {member.fullName}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </div>
                  ))}
                {/* Duplicate first few items for seamless loop */}
                {members
                  .filter(
                    (member) =>
                      member.memberType !== "Other" &&
                      member.memberType !== "Faculty"
                  )
                  .slice(
                    0,
                    Math.ceil(
                      members.filter((member) => member.memberType !== "Other")
                        .length / 2
                    )
                  )
                  .slice(0, 3)
                  .map((member, index) => (
                    <div
                      key={`left-duplicate-${member.id}-${index}`}
                      className="flex-shrink-0 w-64 mx-4"
                    >
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <div className="relative h-72 w-full overflow-hidden bg-muted/20">
                          <Image
                            src={
                              member.profileImageUrl ||
                              "/placeholder.png"
                            }
                            alt={member.fullName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        </div>
                        <CardHeader className="p-4 text-center">
                          <CardTitle className="text-lg">
                            {member.fullName}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </div>
                  ))}
              </div>
            </div>

            {/* Second row - slides right */}
            <div className="relative w-full overflow-hidden">
              <div className="flex animate-slide-right">
                {members
                  .filter(
                    (member) =>
                      member.memberType !== "Other" &&
                      member.memberType !== "Faculty"
                  )
                  .slice(
                    Math.ceil(
                      members.filter((member) => member.memberType !== "Other")
                        .length / 2
                    )
                  )
                  .map((member, index) => (
                    <div
                      key={`right-${member.id}-${index}`}
                      className="flex-shrink-0 w-64 mx-4"
                    >
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <div className="relative h-72 w-full overflow-hidden bg-muted/20">
                          <Image
                            src={
                              member.profileImageUrl ||
                              "/placeholder.png"
                            }
                            alt={member.fullName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        </div>
                        <CardHeader className="p-4 text-center">
                          <CardTitle className="text-lg">
                            {member.fullName}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </div>
                  ))}
                {/* Duplicate first few items for seamless loop */}
                {members
                  .filter(
                    (member) =>
                      member.memberType !== "Other" &&
                      member.memberType !== "Faculty"
                  )
                  .slice(
                    Math.ceil(
                      members.filter((member) => member.memberType !== "Other")
                        .length / 2
                    )
                  )
                  .slice(0, 3)
                  .map((member, index) => (
                    <div
                      key={`right-duplicate-${member.id}-${index}`}
                      className="flex-shrink-0 w-64 mx-4"
                    >
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <div className="relative h-72 w-full overflow-hidden bg-muted/20">
                          <Image
                            src={
                              member.profileImageUrl ||
                              "/placeholder.png"
                            }
                            alt={member.fullName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        </div>
                        <CardHeader className="p-4 text-center">
                          <CardTitle className="text-lg">
                            {member.fullName}
                          </CardTitle>
                        </CardHeader>
                      </Card>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
