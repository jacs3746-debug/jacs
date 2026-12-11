import ProfileView from "./profile-view";

export default function ProfilePage() {
  // TODO: load the signed-in user's real details
  return <ProfileView initial={{ name: "Ada Obi", email: "ada@example.com", phone: "+234 800 000 0000", city: "Abuja", memberSince: "Mar 2026" }} />;
}
