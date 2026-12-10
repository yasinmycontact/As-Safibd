import { Suspense } from "react";
import AuthView from "@/frontend/pages/AuthView";

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthView mode="register" />
    </Suspense>
  );
}
