import { UserProfilePage } from "@/components/profile";

export default function Page() {
  // Renders with its built-in seed data. Once wired to the API, pass
  // initialProfile/initialActivity from GET /api/me and /api/me/activity,
  // and wire onSaveInfo / onChangePassword / onUploadPhoto / onUploadSignature
  // to PUT /api/me, POST /api/me/password, and the two upload endpoints.
  return <UserProfilePage />;
}
