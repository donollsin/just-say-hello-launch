import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Welcome from "@/pages/welcome";
import ChallengeSimple from "@/pages/challenge-simple";
import DailyGreeting from "@/pages/daily-greeting";
import Membership from "@/pages/membership";
import Register from "@/pages/register";
import Login from "@/pages/login";
import Community from "@/pages/community";
import WorldMapPage from "@/pages/world-map-page";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/plant-experience" component={Welcome} />
      <Route path="/welcome" component={Welcome} />
      <Route path="/challenge" component={ChallengeSimple} />
      <Route path="/plant/:plantNum" component={DailyGreeting} />
      <Route path="/daily-greeting" component={DailyGreeting} />
      <Route path="/membership" component={Membership} />
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route path="/community" component={Community} />
      <Route path="/world-map" component={WorldMapPage} />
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
