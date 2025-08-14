import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, Star, CheckCircle, Sparkles, Heart, Leaf, LogIn } from "lucide-react";
import logoImagePath from "@assets/Don_Path.jpeg";

export default function CourseInvitation() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-green-300"></div>
        <div className="absolute top-40 right-20 w-20 h-20 rounded-full bg-emerald-400"></div>
        <div className="absolute bottom-32 left-32 w-24 h-24 rounded-full bg-teal-300"></div>
        <div className="absolute bottom-20 right-10 w-16 h-16 rounded-full bg-green-200"></div>
      </div>
      
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <Link href="/">
            <Button variant="ghost" className="mb-6 text-green-700 hover:text-green-800 hover:bg-green-100">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>

          {/* Main Invitation Card */}
          <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm overflow-hidden">
            <CardHeader className="text-center pb-8 pt-12 bg-gradient-to-b from-green-50/50 to-white/50">
              <div className="flex justify-center mb-8">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-emerald-600 rounded-full blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                  <img 
                    src={logoImagePath} 
                    alt="EarthSong Course" 
                    className="relative w-32 h-32 rounded-full object-cover shadow-lg transform group-hover:scale-105 transition duration-300"
                    style={{
                      mixBlendMode: 'multiply'
                    }}
                  />
                  <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    <Star className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-1 text-sm font-semibold shadow-lg">
                  ✨ Premium Course Experience
                </Badge>
              </div>
              
              <CardTitle className="text-5xl font-bold bg-gradient-to-r from-green-700 to-emerald-800 bg-clip-text text-transparent mb-6">
                The EarthSong Course
              </CardTitle>
              
              <CardDescription className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed font-medium">
                A transformative 12-week journey into plant consciousness and communication. Discover the profound intelligence that surrounds us in the natural world through guided meditation, telepathic practice, and deep nature connection.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-4 sm:px-12 pb-12">
              {/* Course Benefits */}
              <div className="grid md:grid-cols-2 gap-10 mb-16">
                <div className="space-y-8">
                  <h3 className="text-3xl font-bold text-green-800 mb-6 flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-pink-500 rounded-lg flex items-center justify-center mr-4 shadow-lg">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    What You'll Experience
                  </h3>
                  
                  <div className="space-y-6">
                    {[
                      "12 weeks of progressive plant communication training",
                      "Guided meditation to experience plant consciousness",
                      "Learn telepathic communication with plants",
                      "Build lasting relationships with plant allies",
                      "Receive guidance from tree and plant wisdom"
                    ].map((benefit, index) => (
                      <div key={index} className="flex items-start space-x-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-md">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-gray-800 font-medium flex-1 leading-relaxed">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-3xl font-bold text-green-800 mb-6 flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-600 rounded-lg flex items-center justify-center mr-4 shadow-lg">
                      <Leaf className="w-6 h-6 text-white" />
                    </div>
                    Course Features
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="flex items-center space-x-4 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-green-800 text-lg">12-Week Journey</p>
                        <p className="text-green-600 font-medium">Progressive weekly lessons unlock automatically</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-emerald-800 text-lg">Guided by Don</p>
                        <p className="text-emerald-600 font-medium">Expert plant communication teacher</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-6 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-2xl border border-teal-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-teal-800 text-lg">Lifetime Access</p>
                        <p className="text-teal-600 font-medium">Return to lessons anytime</p>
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
                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
                  {/* Full Payment Option */}
                  <div className="relative bg-gradient-to-br from-white to-green-50 border-2 border-green-300 rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-yellow-200 to-orange-300 rounded-full -mr-16 -mt-16 opacity-20"></div>
                    <div className="relative z-10">
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white mb-4 px-4 py-2 text-lg font-bold shadow-lg">✨ Most Popular</Badge>
                      <h4 className="text-2xl font-bold text-green-800 mb-4">Full Payment</h4>
                      <div className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent mb-2">$197</div>
                      <div className="text-lg text-gray-600 font-medium mb-6">One-time payment</div>
                      <div className="space-y-4 text-lg text-gray-700 mb-8">
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">Immediate full access</span>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">Best value option</span>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">Lifetime access</span>
                        </div>
                      </div>
                      <Link href="/course-enrollment" className="block">
                        <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                          Enroll Now - $197
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* Payment Plan Option */}
                  <div className="relative bg-gradient-to-br from-white to-blue-50 border-2 border-blue-300 rounded-3xl p-8 text-center shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                    <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-blue-200 to-indigo-300 rounded-full -ml-16 -mt-16 opacity-20"></div>
                    <div className="relative z-10">
                      <Badge variant="outline" className="border-blue-300 text-blue-800 mb-4 px-4 py-2 text-lg font-bold bg-blue-50">💳 Payment Plan</Badge>
                      <h4 className="text-2xl font-bold text-blue-800 mb-4">3 Payments</h4>
                      <div className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent mb-2">$75 <span className="text-2xl">× 3</span></div>
                      <div className="text-lg text-gray-600 font-medium mb-6">Monthly payments</div>
                      <div className="space-y-4 text-lg text-gray-700 mb-8">
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">Start with $75 today</span>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">2 more payments</span>
                        </div>
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium">Flexible option</span>
                        </div>
                      </div>
                      <Link href="/course-enrollment" className="block">
                        <Button variant="outline" className="w-full border-2 border-blue-600 text-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-700 hover:text-white text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                          Start Plan - $75
                        </Button>
                      </Link>
                    </div>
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