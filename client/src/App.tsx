import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Welcome from "@/pages/welcome";
import ChallengeSimple from "@/pages/challenge-simple";
import DailyGreeting from "@/pages/daily-greeting";
import Gallery from "@/pages/gallery";
import Settings from "@/pages/settings";
import Donate from "@/pages/donate";
import Membership from "@/pages/membership";
import Register from "@/pages/register";
import Login from "@/pages/login";
import Subscribe from "@/pages/subscribe";
import QuickCheckout from "@/pages/quick-checkout";
import ThankYou from "@/pages/thank-you";
import Community from "@/pages/community";
import PlantAttunementCircles from "@/pages/plant-attunement-circles";
import PlantCalendar from "@/pages/plant-calendar";
import WorldMap from "@/pages/world-map";
import Courses from "@/pages/courses";
import CourseInvitation from "@/pages/course-invitation";
import CourseEnrollment from "@/pages/course-enrollment";
import CourseLessons from "@/pages/course-lessons";
import LessonDiscussions from "@/pages/lesson-discussions";
import CreatePassword from "@/pages/create-password";
import Rosemary from "@/pages/rosemary";
import CreatorDashboard from "@/pages/creator-dashboard";
import CreatorLogin from "@/pages/creator-login";
import TestDashboard from "@/pages/test-dashboard";
import CreatorDashboardTest from "@/pages/creator-dashboard-test";
import SimpleTest from "@/pages/simple-test";
import StripeTest from "@/pages/stripe-test";
import Groups from "@/pages/groups/index";
import GroupDetail from "@/pages/groups/[id]";
import ContactImport from "@/pages/contact-import";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/plant-experience" component={Welcome} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/challenge" component={ChallengeSimple} />
      <Route path="/daily-greeting" component={DailyGreeting} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/settings" component={Settings} />
      <Route path="/donate" component={Donate} />
      <Route path="/membership" component={Membership} />
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route path="/subscribe" component={Subscribe} />
      <Route path="/quick-checkout" component={QuickCheckout} />
      <Route path="/thank-you" component={ThankYou} />
      <Route path="/community" component={Community} />
      <Route path="/earthsong-circles" component={PlantAttunementCircles} />
      <Route path="/plant-calendar" component={PlantCalendar} />
      <Route path="/world-map" component={WorldMap} />
      <Route path="/course-invitation" component={CourseInvitation} />
      <Route path="/course-enrollment" component={CourseEnrollment} />
      <Route path="/courses" component={Courses} />
      <Route path="/courses/:courseId/lessons" component={CourseLessons} />
      <Route path="/course-lessons" component={CourseLessons} />
      <Route path="/lessons/:lessonId/discussions" component={LessonDiscussions} />
      <Route path="/create-password" component={CreatePassword} />
      <Route path="/rosemary" component={Rosemary} />
      <Route path="/creator-login" component={CreatorLogin} />
      <Route path="/creator-dashboard" component={CreatorDashboard} />
      <Route path="/dashboard" component={CreatorDashboard} />
      <Route path="/admin" component={CreatorDashboard} />
      <Route path="/groups" component={Groups} />
      <Route path="/groups/:id" component={GroupDetail} />
      <Route path="/contact-import" component={ContactImport} />
      <Route path="/test-dashboard" component={TestDashboard} />
      <Route path="/creator-dashboard-test" component={CreatorDashboardTest} />
      <Route path="/simple-test" component={SimpleTest} />
      <Route path="/stripe-test" component={StripeTest} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
