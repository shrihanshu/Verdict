import { UserProfile } from "@clerk/nextjs";

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <UserProfile />
    </div>
  );
} 