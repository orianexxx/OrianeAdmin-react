import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CreatorPage from "@/pages/creator";
import LoginPage from "@/pages/login-page";
import AppLayout from "@/layouts/app";
import { AnimatePresence, motion } from "framer-motion";
import { navItems } from "@/router/navItems";

const Router = () => {
  const location = useLocation();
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
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LoginPage />} />

          <Route path="/" element={<AppLayout />}>
            {navItems.map((item) => (
              <Route
                key={item.url}
                path={item.url.substring(1)}
                element={
                  <motion.div
                    variants={pageTransition}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="h-[93vh] w-full overflow-y-scroll"
                  >
                    <item.component />
                    <Toaster />
                  </motion.div>
                }
              />
            ))}

            <Route
              path="creator-menu/:username"
              element={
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
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default Router;
