import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import ScrollToTop from "./ScrollToTop.jsx";

/* `overflow-x-clip`, not `hidden`: `hidden` makes this div a scroll container
   and the sticky navbar would have nothing to stick to. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-canvas">
      <a
        href="#main"
        className="btn btn-primary sr-only z-[90] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
