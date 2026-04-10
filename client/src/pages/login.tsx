import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useLogin } from "@/hooks/useAuth";
import { Home, LogIn } from "lucide-react";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const login = useLogin();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login.mutateAsync(data);
      
      // Check if user has course enrollment by making a quick API call
      try {
        const enrollments = await fetch('/api/my-enrollments', { credentials: 'include' });
        if (enrollments.ok) {
          const enrollmentData = await enrollments.json();
          if (enrollmentData && enrollmentData.length > 0) {
            // User has course enrollment, redirect directly to course lessons
            const activeEnrollment = enrollmentData.find((e: any) => e.isActive);
            if (activeEnrollment) {
              toast({
                title: "Welcome back!",
                description: "Taking you to your course lessons...",
              });
              setLocation(`/course-lessons?courseId=${activeEnrollment.courseId}`);
              return;
            }
          }
        }
      } catch (enrollmentError) {
        console.log("Could not fetch enrollments, redirecting to courses page");
      }

      // Default redirect to courses page
      toast({
        title: "Welcome back!",
        description: "Welcome to EarthSong courses.",
      });
      setLocation("/courses");
      
    } catch (error: any) {
      const rawMessage = String(error?.message || "");
      const friendlyMessage = rawMessage.includes("401:")
        ? "Invalid email or password."
        : (error?.message || "Please check your credentials.");
      toast({
        title: "Sign In Failed", 
        description: friendlyMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-natural">
      <div className="max-w-md mx-auto px-4 pt-4">
        <Link href="/">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pb-8">
        <Card className="shadow-lg border-sage/20">
          <CardHeader className="text-center">
            <CardTitle className="font-nature text-2xl text-forest">
              Course Student Sign In
            </CardTitle>
            <p className="text-leaf/70">
              Access your EarthSong Course materials and continue your learning journey
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="your@email.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Your password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-forest hover:bg-forest/90"
                  disabled={login.isPending}
                >
                  {login.isPending ? "Signing In..." : "Sign In"}
                  <LogIn className="w-4 h-4 ml-2" />
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center text-sm text-leaf/60">
              Not enrolled yet?{" "}
              <Link href="/course-invitation">
                <Button variant="link" className="p-0 h-auto text-forest hover:text-forest/80">
                  Enroll in The EarthSong Course
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}