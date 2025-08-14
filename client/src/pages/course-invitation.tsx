import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, Star, CheckCircle, Sparkles, Heart, Leaf, LogIn } from "lucide-react";
import logoImagePath from "@assets/Don_Path.jpeg";

export default function CourseInvitation() {
  return (
    <div className="min-h-screen" style={{backgroundColor: '#f1faeeff'}}>
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-12">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" className="mb-6 hover:bg-white/50" style={{color: '#1d3557ff'}}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          {/* Main Invitation Card */}
          <Card className="border-0 shadow-xl backdrop-blur-sm" style={{backgroundColor: '#ffffff', borderColor: '#a8dadcff', borderWidth: '2px'}}>
            <CardHeader className="text-center pb-8 pt-12" style={{background: 'linear-gradient(to bottom, #f1faeeff 0%, #ffffff 100%)'}}>
              <div className="flex justify-center mb-10">
                <img 
                  src={logoImagePath} 
                  alt="EarthSong Course" 
                  className="w-64 h-48 rounded-lg object-cover opacity-90 drop-shadow-lg"
                  style={{
                    mixBlendMode: 'multiply',
                    filter: 'contrast(1.1) saturate(0.9)'
                  }}
                />
              </div>
              
              <CardTitle className="text-5xl font-bold mb-6" style={{color: '#1d3557ff'}}>
                The EarthSong Course
              </CardTitle>
              
              <CardDescription className="text-xl max-w-3xl mx-auto leading-relaxed font-medium" style={{color: '#457b9dff'}}>
                A transformative 12-week journey into plant consciousness and communication. Discover the profound intelligence that surrounds us in the natural world through guided meditation, telepathic practice, and deep nature connection.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-4 sm:px-12 pb-12">
              {/* Course Benefits */}
              <div className="grid md:grid-cols-2 gap-10 mb-16">
                <div className="space-y-8">
                  <h3 className="text-3xl font-bold mb-6 flex items-center" style={{color: '#1d3557ff'}}>
                    <Heart className="w-8 h-8 mr-4" style={{color: '#457b9dff'}} />
                    What You'll Experience
                  </h3>
                  
                  <div className="space-y-4">
                    {[
                      "12 weeks of progressive plant communication training",
                      "Guided meditation to experience plant consciousness",
                      "Learn telepathic communication with plants",
                      "Build lasting relationships with plant allies",
                      "Receive guidance from tree and plant wisdom"
                    ].map((benefit, index) => (
                      <div key={index} className="flex items-start space-x-4 p-4 rounded-lg hover:shadow-md transition-all duration-200" style={{backgroundColor: '#a8dadcff', borderColor: '#457b9dff', borderWidth: '1px'}}>
                        <CheckCircle className="w-6 h-6 mt-0.5 flex-shrink-0" style={{color: '#1d3557ff'}} />
                        <span className="font-medium leading-relaxed" style={{color: '#1d3557ff'}}>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-3xl font-bold mb-6 flex items-center" style={{color: '#1d3557ff'}}>
                    <Leaf className="w-8 h-8 mr-4" style={{color: '#457b9dff'}} />
                    Course Features
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 p-6 rounded-lg hover:shadow-md transition-all duration-200" style={{backgroundColor: '#a8dadcff', borderColor: '#457b9dff', borderWidth: '1px'}}>
                      <Clock className="w-8 h-8" style={{color: '#457b9dff'}} />
                      <div>
                        <p className="font-bold text-lg" style={{color: '#1d3557ff'}}>12-Week Journey</p>
                        <p className="font-medium" style={{color: '#457b9dff'}}>Progressive weekly lessons unlock automatically</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 rounded-lg hover:shadow-md transition-all duration-200" style={{backgroundColor: '#a8dadcff', borderColor: '#457b9dff', borderWidth: '1px'}}>
                      <Users className="w-8 h-8" style={{color: '#457b9dff'}} />
                      <div>
                        <p className="font-bold text-lg" style={{color: '#1d3557ff'}}>Guided by Don</p>
                        <p className="font-medium" style={{color: '#457b9dff'}}>Expert plant communication teacher</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 rounded-lg hover:shadow-md transition-all duration-200" style={{backgroundColor: '#a8dadcff', borderColor: '#457b9dff', borderWidth: '1px'}}>
                      <Star className="w-8 h-8" style={{color: '#457b9dff'}} />
                      <div>
                        <p className="font-bold text-lg" style={{color: '#1d3557ff'}}>Lifetime Access</p>
                        <p className="font-medium" style={{color: '#457b9dff'}}>Return to lessons anytime</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="text-center space-y-6">
                <div className="inline-block">
                  <Badge variant="secondary" className="px-6 py-2 text-lg border" style={{backgroundColor: '#f1faeeff', color: '#1d3557ff', borderColor: '#a8dadcff'}}>
                    Limited Time Offer
                  </Badge>
                </div>
                
                <h3 className="text-3xl font-bold" style={{color: '#1d3557ff'}}>
                  Ready to Begin Your EarthSong Journey?
                </h3>
                
                <p className="text-lg max-w-xl mx-auto" style={{color: '#457b9dff'}}>
                  Experience a profound shift in how you perceive and communicate with the plant kingdom through this transformative 12-week course
                </p>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
                  {/* Full Payment Option */}
                  <div className="rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300" style={{backgroundColor: '#ffffff', borderColor: '#a8dadcff', borderWidth: '2px'}}>
                    <Badge className="text-white mb-4 px-4 py-2 text-sm font-semibold" style={{backgroundColor: '#1d3557ff'}}>Most Popular</Badge>
                    <h4 className="text-2xl font-bold mb-4" style={{color: '#1d3557ff'}}>Full Payment</h4>
                    <div className="text-5xl font-bold mb-2" style={{color: '#1d3557ff'}}>$197</div>
                    <div className="text-lg font-medium mb-6" style={{color: '#457b9dff'}}>One-time payment</div>
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>Immediate full access</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>Best value option</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>Lifetime access</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button className="w-full text-white text-lg py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:opacity-90" style={{backgroundColor: '#457b9dff'}}>
                        Enroll Now - $197
                      </Button>
                    </Link>
                  </div>

                  {/* Payment Plan Option */}
                  <div className="rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300" style={{backgroundColor: '#f1faeeff', borderColor: '#a8dadcff', borderWidth: '2px'}}>
                    <Badge variant="outline" className="mb-4 px-4 py-2 text-sm font-semibold" style={{borderColor: '#457b9dff', color: '#1d3557ff'}}>Payment Plan</Badge>
                    <h4 className="text-2xl font-bold mb-4" style={{color: '#1d3557ff'}}>3 Payments</h4>
                    <div className="text-5xl font-bold mb-2" style={{color: '#1d3557ff'}}>$75 <span className="text-2xl">× 3</span></div>
                    <div className="text-lg font-medium mb-6" style={{color: '#457b9dff'}}>Monthly payments</div>
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>Start with $75 today</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>2 more payments</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5" style={{color: '#457b9dff'}} />
                        <span className="font-medium" style={{color: '#1d3557ff'}}>Flexible option</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button variant="outline" className="w-full text-lg py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:text-white hover:opacity-90" style={{borderColor: '#457b9dff', borderWidth: '2px', color: '#457b9dff'}}>
                        Start Plan - $75
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Early Adopter Discount Notice */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 max-w-lg mx-auto">
                  <div className="flex items-center justify-center space-x-2 text-yellow-800">
                    <Star className="w-5 h-5 text-yellow-600" />
                    <span className="font-semibold">Early Adopter Special: 50% Off!</span>
                  </div>
                  <p className="text-center text-yellow-700 text-sm mt-2">
                    Use code <strong>"early adopters"</strong> at checkout
                  </p>
                </div>

                {/* Already a Course Student - Sign In */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 max-w-lg mx-auto">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 text-blue-800 mb-2">
                      <LogIn className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold">Already a Course Student?</span>
                    </div>
                    <p className="text-blue-700 text-sm mb-3">
                      Sign in here to access your EarthSong Course materials and continue your learning
                    </p>
                    <Link href="/login">
                      <Button variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white">
                        Course Student Sign In
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-4 justify-center pt-2 max-w-md mx-auto">
                  <Link href="/membership" className="w-full">
                    <Button 
                      variant="outline" 
                      size="lg" 
                      className="w-full border-2 border-green-600 text-green-700 hover:bg-green-50 px-4 py-4 text-base sm:text-lg font-semibold min-h-[56px]"
                    >
                      Learn About Membership
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Testimonial Placeholder */}
              <div className="mt-16 p-8 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl">
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-6 h-6 text-yellow-500 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-lg italic text-green-800 mb-4 max-w-2xl mx-auto">
                    "The EarthSong Course opened my heart to the profound intelligence of plants. The guided meditation in lesson one alone transformed my entire understanding of consciousness."
                  </blockquote>
                  <cite className="text-green-700 font-medium">— Sarah M., EarthSong Graduate</cite>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}