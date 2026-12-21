import type { Metadata } from "next";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Join Bechedaw.com to buy or sell pre-owned goods.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
