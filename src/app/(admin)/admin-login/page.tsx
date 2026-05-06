import { Suspense } from "react";
import { LoginForm } from "./login-form";
import { Loader2, Fingerprint } from "lucide-react";

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* 背景装饰图案 */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <div className="w-full max-w-[420px] space-y-8 z-10">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 ring-1 ring-primary/20 shadow-lg shadow-primary/5">
            <Fingerprint className="w-8 h-8 text-primary" strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Craft 管理中枢
          </h2>
          <p className="text-muted-foreground text-sm">
            欢迎回来，请输入您的管理员凭证以继续
          </p>
        </div>
        
        <Suspense fallback={
          <div className="flex justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
