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
  email: z.string().email("Valid email is required"),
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
      const result = await login.mutateAsync(data);
      // Check if user has active subscription
      const user = (result as any)?.user;
      if (user?.subscriptionStatus === 'active') {
        toast({
          title: "Welcome back!",
          description: "Taking you to the community...",
        });
        setTimeout(() => {
          setLocation("/community");
        }, 1500);
      } else {
        toast({
          title: "Welcome back!",
          description: "Taking you to membership options...",
        });
        setTimeout(() => {
          setLocation("/subscribe");
        }, 1500);
      }
    } catch (error: any) {
      toast({
        title: "Sign In Failed", 
        description: error.message || "Please check your credentials.",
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
              Welcome Back
            </CardTitle>
            <p className="text-leaf/70">
              Sign in to access the community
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
              Don't have an account?{" "}
              <Link href="/register">
                <Button variant="link" className="p-0 h-auto text-forest hover:text-forest/80">
                  Join the community
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}