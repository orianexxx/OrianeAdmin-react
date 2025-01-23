import "./globals.css";
import React from "react";
import { BrowserRouter } from "react-router-dom";
import Router from "@/router/router";
import { AuthProvider } from "./context/AuthContext";
import { EnvironmentProvider } from "@/context/EnvironmentContext";

const basePath = import.meta.env.VITE_BASE_PATH || '/';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <EnvironmentProvider>
        <BrowserRouter basename={basePath}>
          <Router />
        </BrowserRouter>
      </EnvironmentProvider>
    </AuthProvider>
  );
};

export default App;
