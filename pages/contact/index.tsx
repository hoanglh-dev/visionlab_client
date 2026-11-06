import Seo from "@/components/Seo";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function ContactPage() {
  return (
    <>
      <Seo
        title="Contact | CVAR Lab"
        description="Contact CVAR Lab for research collaboration and inquiries."
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-12">
          <h1 className="mb-4 text-3xl font-bold tracking-tight">Contact Us</h1>
          <p className="text-lg text-muted-foreground">
            Get in touch with our lab for research collaboration, inquiries, or visit information.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Contact Information */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Lab Information</CardTitle>
                <CardDescription>
                  Our location and contact details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start space-x-4">
                  <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Address</h3>
                    <address className="not-italic text-muted-foreground">
                      FPT University Cantho Campus<br />
                      Số 600 Đường Nguyễn Văn Cừ (nối dài),<br />
                      P. An Bình, Q. Ninh Kiều,<br />
                      TP. Cần Thơ
                    </address>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Phone</h3>
                    <p className="text-muted-foreground">0975 894 685</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Email</h3>
                    <p className="text-muted-foreground">
                      <a href="mailto:vinhnd@aivnleaning.edu.vn" className="hover:underline">
                        vinhnd@aivnleaning.edu.vn
                      </a>
                    </p>
                    <p className="text-muted-foreground mt-2">
                      <a href="mailto:nguyendinhvinh2004@gmail.com" className="hover:underline">
                        nguyendinhvinh2004@gmail.com
                      </a>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Visiting Hours</CardTitle>
                <CardDescription>
                  When you can visit our lab
                </CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="space-y-4">
                  <div className="flex justify-between">
                    <dt className="font-medium">Monday - Friday</dt>
                    <dd className="text-muted-foreground">9:00 AM - 5:00 PM</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Saturday</dt>
                    <dd className="text-muted-foreground">10:00 AM - 2:00 PM</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">Sunday</dt>
                    <dd className="text-muted-foreground">Closed</dd>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    For lab tours, please schedule an appointment in advance by email.
                  </p>
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Send Us a Message</CardTitle>
                <CardDescription>
                  Fill out the form below and we&apos;ll get back to you as soon as possible
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="first-name" className="text-sm font-medium">
                        First name
                      </label>
                      <Input id="first-name" placeholder="John" />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="last-name" className="text-sm font-medium">
                        Last name
                      </label>
                      <Input id="last-name" placeholder="Doe" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                      Email
                    </label>
                    <Input id="email" type="email" placeholder="example@email.com" />
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="subject" className="text-sm font-medium">
                      Subject
                    </label>
                    <Input id="subject" placeholder="Research Collaboration" />
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium">
                      Message
                    </label>
                    <Textarea 
                      id="message" 
                      placeholder="Please describe your inquiry or message..."
                      rows={5}
                    />
                  </div>
                  
                  <Button type="submit" className="w-full">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Research Collaboration</CardTitle>
              <CardDescription>
                Interested in working with us?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                We are always open to potential research collaborations with academic institutions, 
                industry partners, and talented researchers. If you are interested in collaborating
                with our lab, please contact us with a brief description of your research interests
                and proposed collaboration.
              </p>
              <p>
                For prospective students interested in joining our lab, please check the 
                application process on the university&apos;s graduate admissions website and 
                mention your interest in our lab in your application.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
} 