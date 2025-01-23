import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useNavItems } from "@/router/nav";
import CreatorPage from "@/pages/creator";
import LoginPage from "@/pages/login-page";
import AppLayout from "@/layouts/app";
import { AnimatePresence, motion } from "framer-motion";

const entryPoint = import.meta.env.VITE_ENTRY_POINT || '/';

const Router = () => {
  const location = useLocation();
  const navItems = useNavItems();
  const [isLoading, setIsLoading] = useState(false);
  const pageTransition = {
    initial: { opacity: 0, y: 50 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, y: -50, transition: { duration: 0.5 } },
  };

  useEffect(() => {
    const handleBeforeUnload = () => {
      setIsLoading(true);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
          <LoadingSpinner />
          <p className="ml-2 text-primary font-medium">Loading...</p>
        </div>
      )}
      <AnimatePresence mode="wait">
        <Routes location={location}>
          <Route path="/" element={<Navigate to={entryPoint} replace />} />
          <Route
            path={entryPoint}
            element={
              <div>
                <LoginPage />
                <Toaster />
              </div>
            }
          />

          {navItems.map((item) =>
            item.protected ? (
              <Route
                key={item.href}
                path={item.href}
                element={
                  <AppLayout>
                    <motion.div
                      variants={pageTransition}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="h-[93vh] w-full overflow-y-hidden"
                    >
                      <item.component />
                      <Toaster />
                    </motion.div>
                  </AppLayout>
                }
              />
            ) : (
              <Route
                key={item.href}
                path={item.href}
                element={<item.component />}
              />
            )
          )}

          <Route path="*" element={<Navigate to="/" replace />} />
          <Route
            key="/creator-menu/:username"
            path="/creator-menu/:username"
            element={
              <AppLayout>
                <motion.div
                  variants={pageTransition}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="h-[93vh] w-full overflow-y-scroll"
                >
                  <CreatorPage />
                  <Toaster />
                </motion.div>
              </AppLayout>
            }
          />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default Router;
