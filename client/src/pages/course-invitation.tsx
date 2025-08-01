import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, Users, Star, CheckCircle, Sparkles, Heart, Leaf } from "lucide-react";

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
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                    <Sparkles className="w-12 h-12 text-white" />
                  </div>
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
                      "12 lessons of progressive plant communication training",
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
                        <p className="font-medium text-green-800">12-Lesson Journey</p>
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

                <div className="flex flex-col gap-4 justify-center pt-6 max-w-md mx-auto">
                  <Link href="/courses" className="w-full">
                    <Button 
                      size="lg" 
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-4 text-base sm:text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 min-h-[56px] whitespace-normal leading-tight"
                    >
                      <span className="flex items-center justify-center text-center">
                        Enroll in The EarthSong Course
                        <Sparkles className="ml-2 w-5 h-5 flex-shrink-0" />
                      </span>
                    </Button>
                  </Link>
                  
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