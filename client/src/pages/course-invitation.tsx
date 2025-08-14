import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, Star, CheckCircle, Sparkles, Heart, Leaf, LogIn } from "lucide-react";
import logoImagePath from "@assets/Don_Path.jpeg";

export default function CourseInvitation() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" className="mb-6 text-green-700 hover:text-green-800 hover:bg-green-100">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          {/* Main Invitation Card */}
          <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-8 pt-12">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <img 
                    src={logoImagePath} 
                    alt="EarthSong Course" 
                    className="w-24 h-24 rounded-full object-cover shadow-lg"
                    style={{
                      mixBlendMode: 'multiply'
                    }}
                  />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                    <Star className="w-4 h-4 text-yellow-800" />
                  </div>
                </div>
              </div>
              
              <CardTitle className="text-4xl font-bold text-green-800 mb-4">
                The EarthSong Course
              </CardTitle>
              
              <CardDescription className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                A transformative 12-week journey into plant consciousness and communication. Discover the profound intelligence that surrounds us in the natural world.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-4 sm:px-12 pb-12">
              {/* Course Benefits */}
              <div className="grid md:grid-cols-2 gap-8 mb-12">
                <div className="space-y-6">
                  <h3 className="text-2xl font-semibold text-green-800 mb-4 flex items-center">
                    <Heart className="w-6 h-6 mr-3 text-red-500" />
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
                      <div key={index} className="flex items-start space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-2xl font-semibold text-green-800 mb-4 flex items-center">
                    <Leaf className="w-6 h-6 mr-3 text-green-600" />
                    Course Features
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
                      <Clock className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800">12-Week Journey</p>
                        <p className="text-sm text-green-600">Progressive weekly lessons unlock automatically</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-4 bg-emerald-50 rounded-lg">
                      <Users className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="font-medium text-emerald-800">Guided by Don</p>
                        <p className="text-sm text-emerald-600">Expert plant communication teacher</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-4 bg-teal-50 rounded-lg">
                      <Star className="w-5 h-5 text-teal-600" />
                      <div>
                        <p className="font-medium text-teal-800">Lifetime Access</p>
                        <p className="text-sm text-teal-600">Return to lessons anytime</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Call to Action */}
              <div className="text-center space-y-6">
                <div className="inline-block">
                  <Badge variant="secondary" className="px-6 py-2 text-lg bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200">
                    Limited Time Offer
                  </Badge>
                </div>
                
                <h3 className="text-3xl font-bold text-green-800">
                  Ready to Begin Your EarthSong Journey?
                </h3>
                
                <p className="text-lg text-gray-600 max-w-xl mx-auto">
                  Experience a profound shift in how you perceive and communicate with the plant kingdom through this transformative 12-week course
                </p>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-8">
                  {/* Full Payment Option */}
                  <div className="bg-white border-2 border-green-200 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                    <div className="mb-4">
                      <Badge className="bg-green-100 text-green-800 mb-2">Most Popular</Badge>
                      <h4 className="text-xl font-bold text-green-800 mb-2">Full Payment</h4>
                      <div className="text-3xl font-bold text-green-600 mb-1">$197</div>
                      <div className="text-sm text-gray-600">One-time payment</div>
                    </div>
                    <div className="space-y-2 text-sm text-gray-700 mb-6">
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Immediate full access</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Best value option</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Lifetime access</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                        Enroll Now - $197
                      </Button>
                    </Link>
                  </div>

                  {/* Payment Plan Option */}
                  <div className="bg-white border-2 border-blue-200 rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
                    <div className="mb-4">
                      <Badge variant="outline" className="border-blue-200 text-blue-800 mb-2">Payment Plan</Badge>
                      <h4 className="text-xl font-bold text-blue-800 mb-2">3 Payments</h4>
                      <div className="text-3xl font-bold text-blue-600 mb-1">$75 <span className="text-lg">× 3</span></div>
                      <div className="text-sm text-gray-600">Monthly payments</div>
                    </div>
                    <div className="space-y-2 text-sm text-gray-700 mb-6">
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        <span>Start with $75 today</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        <span>2 more payments</span>
                      </div>
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                        <span>Flexible option</span>
                      </div>
                    </div>
                    <Link href="/course-enrollment" className="block">
                      <Button variant="outline" className="w-full border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white">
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