import { ResetPassword } from "@/views/PasswordReset";
import { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin" /></div>}>
      <ResetPassword />
    </Suspense>
  );
}
