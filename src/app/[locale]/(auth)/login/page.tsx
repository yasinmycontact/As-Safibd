import { Suspense } from "react";
import AuthView from "@/frontend/pages/AuthView";

export default function LoginPage() {
  return (
    <Suspense>
      <AuthView mode="login" />
    </Suspense>
  );
}
