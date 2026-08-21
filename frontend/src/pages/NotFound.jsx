// frontend/src/pages/NotFound.jsx
import { useNavigate } from "react-router-dom";
import { FiHome } from "react-icons/fi";
import { motion } from "framer-motion";

import AppShell from "../components/layout/AppShell";
import PageContainer from "../components/layout/PageContainer";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <AppShell>
      <PageContainer className="flex min-h-[calc(100vh-16rem)] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="text-center max-w-md mx-auto"
        >
          <div className="text-9xl font-bold text-[#155EE4]/20 select-none">
            404
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-theme-secondary">
            The page you are looking for does not exist or has been moved.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#155EE4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0f4fc7] active:scale-[0.98]"
          >
            <FiHome size={18} />
            Back to Home
          </button>
        </motion.div>
      </PageContainer>
    </AppShell>
  );
};

export default NotFound;
