"use client";
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from "sonner";
import Navbar from "@/components/Navbar";

export default function WithNavbarLayout({ children }) {
  return (
    <ClerkProvider>
      <Navbar />
      {children}
      <Toaster />
    </ClerkProvider>
  );
} 