import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, Star, CheckCircle, Sparkles, Heart, Leaf, LogIn } from "lucide-react";
import logoImagePath from "@assets/2C0F8B31-1B80-4161-9256-3D6862B59E77_1754767415810.png";

export default function CourseInvitation() {
  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" className="mb-6 text-forest hover:text-forest hover:bg-white/50">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          {/* Main Invitation Card */}
          <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm border border-sage/30">
            <CardHeader className="text-center pb-8 pt-12 bg-gradient-to-b from-natural/60 to-white/90">
              <div className="flex justify-center mb-10">
                <img 
                  src={logoImagePath} 
                  alt="Just Say Hello to a Plant Today" 
                  className="w-48 h-48 object-contain drop-shadow-lg"
                  style={{
                    mixBlendMode: 'multiply'
                  }}
                />
              </div>
              
              <CardTitle className="text-5xl font-bold text-forest mb-6">
                The EarthSong Course
              </CardTitle>
              
              <CardDescription className="text-xl text-leaf max-w-3xl mx-auto leading-relaxed font-medium">
                A transformative 12-week journey into plant consciousness and communication. Discover the profound intelligence that surrounds us in the natural world through guided meditation, telepathic practice, and deep nature connection.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-4 sm:px-12 pb-12">
              {/* Course Benefits */}
              <div className="grid md:grid-cols-2 gap-10 mb-16">
                <div className="space-y-8">
                  <h3 className="text-3xl font-bold text-forest mb-6 flex items-center">
                    <Heart className="w-8 h-8 mr-4 text-sage" />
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
                      <div key={index} className="flex items-start space-x-4 p-4 bg-sage/20 rounded-lg border border-sage/40 hover:shadow-md transition-all duration-200">
                        <CheckCircle className="w-6 h-6 text-forest mt-0.5 flex-shrink-0" />
                        <span className="text-leaf font-medium leading-relaxed">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-3xl font-bold text-forest mb-6 flex items-center">
                    <Leaf className="w-8 h-8 mr-4 text-sage" />
                    Course Features
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 p-6 bg-sage/20 rounded-lg border border-sage/40 hover:shadow-md transition-all duration-200">
                      <Clock className="w-8 h-8 text-sage" />
                      <div>
                        <p className="font-bold text-forest text-lg">12-Week Journey</p>
                        <p className="text-leaf font-medium">Progressive weekly lessons unlock automatically</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 bg-sage/20 rounded-lg border border-sage/40 hover:shadow-md transition-all duration-200">
                      <Users className="w-8 h-8 text-sage" />
                      <div>
                        <p className="font-bold text-forest text-lg">Guided by Don</p>
                        <p className="text-leaf font-medium">Expert plant communication teacher</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 bg-sage/20 rounded-lg border border-sage/40 hover:shadow-md transition-all duration-200">
                      <Star className="w-8 h-8 text-sage" />
                      <div>
                        <p className="font-bold text-forest text-lg">Lifetime Access</p>
                        <p className="text-leaf font-medium">Return to lessons anytime</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="text-center space-y-6">
                <div className="inline-block">
                  <Badge variant="secondary" className="px-6 py-2 text-lg bg-sage/30 text-forest border border-sage">
                    Limited Time Offer
                  </Badge>
                </div>
                
                <h3 className="text-3xl font-bold text-forest">
                  Ready to Begin Your EarthSong Journey?
                </h3>
                
                <p className="text-lg text-leaf max-w-xl mx-auto">
                  Experience a profound shift in how you perceive and communicate with the plant kingdom through this transformative 12-week course
                </p>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
                  {/* Full Payment Option */}
                  <div className="bg-white/95 border-2 border-sage rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300">
                    <Badge className="bg-forest text-white mb-4 px-4 py-2 text-sm font-semibold">Most Popular</Badge>
                    <h4 className="text-2xl font-bold text-forest mb-4">Full Payment</h4>
                    <div className="text-5xl font-bold text-forest mb-2">$197</div>
                    <div className="text-lg text-leaf font-medium mb-6">One-time payment</div>
                    <div className="space-y-3 text-leaf mb-8">
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">Immediate full access</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">Best value option</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">Lifetime access</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button className="w-full bg-forest hover:bg-forest/90 text-white text-lg py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        Enroll Now - $197
                      </Button>
                    </Link>
                  </div>

                  {/* Payment Plan Option */}
                  <div className="bg-natural/40 border-2 border-sage rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300">
                    <Badge variant="outline" className="border-sage text-forest mb-4 px-4 py-2 text-sm font-semibold">Payment Plan</Badge>
                    <h4 className="text-2xl font-bold text-forest mb-4">3 Payments</h4>
                    <div className="text-5xl font-bold text-forest mb-2">$75 <span className="text-2xl">× 3</span></div>
                    <div className="text-lg text-leaf font-medium mb-6">Monthly payments</div>
                    <div className="space-y-3 text-leaf mb-8">
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">Start with $75 today</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">2 more payments</span>
                      </div>
                      <div className="flex items-center justify-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-sage" />
                        <span className="font-medium">Flexible option</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button className="w-full bg-forest hover:bg-forest/90 text-white text-lg py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        Start Plan - $75
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Try First Lesson Free */}
                <div className="bg-gradient-to-r from-sage/30 to-earth/40 border border-sage/60 rounded-lg p-6 mb-8 max-w-lg mx-auto">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 text-forest mb-3">
                      <Sparkles className="w-5 h-5" />
                      <span className="font-bold text-lg">Try Before You Enroll</span>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <p className="text-leaf text-sm mb-4">
                      Experience our guided plant meditation and see what the course offers
                    </p>
                    <Link href="/course-lessons?courseId=1&demo=true">
                      <Button className="bg-sage hover:bg-sage/90 text-white px-6 py-3 text-base font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        Try First Lesson Free
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Early Adopter Discount Notice */}
                <div className="bg-earth border border-earth/60 rounded-lg p-4 mb-6 max-w-lg mx-auto">
                  <div className="flex items-center justify-center space-x-2 text-leaf">
                    <span className="font-semibold">Early Adopter Special: 50% Off!</span>
                  </div>
                  <p className="text-center text-leaf text-sm mt-2">
                    Use code <strong>"early adopters"</strong> at checkout
                  </p>
                </div>

                {/* Already a Course Student - Sign In */}
                <div className="bg-earth border border-earth/60 rounded-lg p-4 mb-6 max-w-lg mx-auto">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 text-leaf mb-2">
                      <span className="font-semibold">Already a Course Student?</span>
                    </div>
                    <p className="text-leaf text-sm mb-3">
                      Sign in here to access your EarthSong Course materials and continue your learning
                    </p>
                    <Link href="/login">
                      <Button className="bg-forest hover:bg-forest/90 text-white">
                        Course Student Sign In
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-4 justify-center pt-2 max-w-md mx-auto">
                  <div className="bg-earth border border-earth/60 rounded-lg p-4">
                    <Link href="/membership" className="block">
                      <Button 
                        size="lg" 
                        className="w-full bg-forest hover:bg-forest/90 text-white px-4 py-4 text-base sm:text-lg font-semibold min-h-[56px]"
                      >
                        Learn About Membership
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Testimonial Placeholder */}
              <div className="mt-16 p-8 bg-earth rounded-2xl border border-earth/60">
                <div className="text-center">
                  <blockquote className="text-lg italic text-leaf mb-4 max-w-2xl mx-auto">
                    "The EarthSong Course opened my heart to the profound intelligence of plants. The guided meditation in lesson one alone transformed my entire understanding of consciousness."
                  </blockquote>
                  <cite className="text-leaf font-medium">— Sarah M., EarthSong Graduate</cite>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}