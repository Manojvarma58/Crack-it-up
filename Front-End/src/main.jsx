import React from "react";
import ReactDOM from "react-dom/client";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App.jsx";
import "bootstrap/dist/css/bootstrap.min.css";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key")
}

createRoot(document.getElementById('root')).render(
  <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
    <StrictMode>
        <App />
    </StrictMode>    
  </ClerkProvider>
)
