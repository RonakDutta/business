import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { SavedEventsProvider } from "./context/SavedEventsContext.jsx";
import { MusicProvider } from "./context/MusicContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { EventsProvider } from "./context/EventsContext.jsx";
import { SiteProvider } from "./context/SiteContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { RsvpProvider } from "./context/RsvpContext.jsx";
import "./index.css";

/* Order matters: events need the venue from SiteProvider, and RSVPs and saved
   events need both the signed-in user and the events. */
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <SiteProvider>
              <EventsProvider>
                <RsvpProvider>
                  <SavedEventsProvider>
                    <MusicProvider>
                      <App />
                    </MusicProvider>
                  </SavedEventsProvider>
                </RsvpProvider>
              </EventsProvider>
            </SiteProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
