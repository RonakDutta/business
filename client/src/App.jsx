import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { ClayDefs } from "./components/ClayArt.jsx";
import { useReveal } from "./hooks/useReveal.js";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Events from "./pages/Events.jsx";
import EventDetail from "./pages/EventDetail.jsx";
import GalleryPage from "./pages/GalleryPage.jsx";
import TeamPage from "./pages/TeamPage.jsx";
import TestimonialDetail from "./pages/TestimonialDetail.jsx";
import AlbumDetail from "./pages/AlbumDetail.jsx";
import Guidelines from "./pages/Guidelines.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import NotFound from "./pages/NotFound.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import RequireUser from "./components/RequireUser.jsx";
import Me from "./pages/Me.jsx";

// The organiser console is its own download, so visitors never pay for it.
const AdminLayout = lazy(() => import("./components/AdminLayout.jsx"));
const Overview = lazy(() => import("./pages/admin/Overview.jsx"));
const Meetups = lazy(() => import("./pages/admin/Meetups.jsx"));
const EventForm = lazy(() => import("./pages/admin/EventForm.jsx"));
const Payments = lazy(() => import("./pages/admin/Payments.jsx"));
const Members = lazy(() => import("./pages/admin/Members.jsx"));
const Messages = lazy(() => import("./pages/admin/Messages.jsx"));
const TeamAdmin = lazy(() => import("./pages/admin/TeamAdmin.jsx"));
const Settings = lazy(() => import("./pages/admin/Settings.jsx"));

export default function App() {
  useReveal();

  return (
    <>
      <ClayDefs />
      <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/testimonials/:id" element={<TestimonialDetail />} />
        <Route path="/gallery/:id" element={<AlbumDetail />} />
        <Route path="/guidelines" element={<Guidelines />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/me"
          element={
            <RequireUser>
              <Me />
            </RequireUser>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin sits outside the public Layout, no navbar, footer or music. */}
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <Suspense fallback={null}>
              <AdminLayout />
            </Suspense>
          </RequireAdmin>
        }
      >
        <Route index element={<Overview />} />
        <Route path="events" element={<Meetups />} />
        <Route path="events/new" element={<EventForm />} />
        <Route path="events/:id" element={<EventForm />} />
        <Route path="payments" element={<Payments />} />
        <Route path="members" element={<Members />} />
        <Route path="messages" element={<Messages />} />
        <Route path="team" element={<TeamAdmin />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
    </>
  );
}
