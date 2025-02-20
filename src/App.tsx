import "./globals.css";
import React from "react";
import { BrowserRouter } from "react-router-dom";
import Router from "@/router/router";
import { AuthProvider } from "@/context/AuthProvider";
import { EnvironmentProvider } from "@/context/EnvironmentProvider";
import { Toaster } from "@/components/ui/sonner";

const basePath = import.meta.env.VITE_BASE_PATH || "/";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <EnvironmentProvider>
        <BrowserRouter basename={basePath}>
          <Router />
          <Toaster
            toastOptions={{
              classNames: {
                error: "bg-red-400 text-white",
                success: "bg-green-400 text-black",
                warning: "bg-yellow-400",
                info: "bg-blue-400",
              },
            }}
            position="bottom-right"
          />
        </BrowserRouter>
      </EnvironmentProvider>
    </AuthProvider>
  );
};

export default App;
