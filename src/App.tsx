import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Courses from "./pages/Courses.tsx";
import CourseDetail from "./pages/CourseDetail.tsx";
import About from "./pages/About.tsx";
import ContactPage from "./pages/ContactPage.tsx";
import FreeTrial from "./pages/FreeTrial.tsx";
import Gallery from "./pages/Gallery.tsx";
import Classroom from "./pages/Classroom.tsx";
import Login from "./pages/Login.tsx";
import Signup from "./pages/Signup.tsx";
import AchievementsPage from "./pages/Achievements.tsx";
import Privacy from "./pages/Privacy.tsx";
import Terms from "./pages/Terms.tsx";
import Cookies from "./pages/Cookies.tsx";
import TournamentsPage from "./pages/Tournaments.tsx";
import TournamentDetailPage from "./pages/TournamentDetail.tsx";
import TournamentRegisterPage from "./pages/TournamentRegister.tsx";
import TournamentAdminPage from "./pages/admin/TournamentAdmin.tsx";
import TournamentNewPage from "./pages/admin/TournamentNew.tsx";
import TournamentEditPage from "./pages/admin/TournamentEdit.tsx";
import TournamentRegistrationsPage from "./pages/admin/TournamentRegistrations.tsx";
import { AdminLogin } from "./components/admin/AdminGuard.tsx";
import { FloatingActions } from "@/components/site/FloatingActions";
import { SmoothScroll } from "@/components/SmoothScroll";
// import ClubBooking from "./pages/ClubBooking.tsx";
import ChessCamp from "./pages/ChessCamp.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SmoothScroll />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/free-trial" element={<FreeTrial />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/classroom" element={<Classroom />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookies" element={<Cookies />} />
          {/* Tournament — Public */}
          <Route path="/tournaments" element={<TournamentsPage />} />
          <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          <Route path="/tournaments/:id/register" element={<TournamentRegisterPage />} />
          {/* Tournament — Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/tournaments" element={<TournamentAdminPage />} />
          <Route path="/admin/tournaments/new" element={<TournamentNewPage />} />
          <Route path="/admin/tournaments/:id/edit" element={<TournamentEditPage />} />
          <Route path="/admin/tournaments/:id/registrations" element={<TournamentRegistrationsPage />} />
          {/* Club Booking */}
          {/* <Route path="/club" element={<ClubBooking />} /> */}
          {/* Chess Camp */}
          <Route path="/chess-camp" element={<ChessCamp />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <FloatingActions />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
