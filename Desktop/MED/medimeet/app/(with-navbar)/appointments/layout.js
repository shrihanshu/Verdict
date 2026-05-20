import { auth } from "@clerk/nextjs";
import { redirect } from "next/navigation";

export default function AppointmentsLayout({ children }) {
  const { userId } = auth();
  if (!userId) {
    redirect("/login");
  }
  return <>{children}</>;
} 