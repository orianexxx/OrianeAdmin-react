import "./globals.css";
import React from "react";
import { BrowserRouter } from "react-router-dom";
import Router from "@/router/router";
import { AuthProvider } from "./context/AuthContext";
import { EnvironmentProvider } from "@/context/EnvironmentContext";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <EnvironmentProvider>
        <BrowserRouter>
          <Router />
        </BrowserRouter>
      </EnvironmentProvider>
    </AuthProvider>
  );
};

export default App;
