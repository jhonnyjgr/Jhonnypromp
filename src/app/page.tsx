"use client";

import React from "react";
import { useNavigation } from "@/context/NavigationContext";
import { useProfile } from "@/context/ProfileContext";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HomePage from "@/components/home/HomePage";
import MyPromptsPage from "@/components/prompts/MyPromptsPage";
import CommunityFeed from "@/components/prompts/CommunityFeed";
import { Loader2 } from "lucide-react";

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2, ease: "easeIn" as const } },
};

export default function MainPage() {
  const { currentPage } = useNavigation();
  const { mounted } = useProfile();

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          <p className="text-sm text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage />;
      case "my-prompts":
        return <MyPromptsPage />;
      case "community":
        return <CommunityFeed />;
      case "prompt-editor":
        return <MyPromptsPage />;
      case "profile":
        return <MyPromptsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
