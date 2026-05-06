"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, LockKeyhole, User } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        username,
        password,
      });

      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("身份验证成功");
        
        // Next.js App Router 中，登录后最佳跳转方式：
        // 1. router.push 会触发客户端导航
        // 2. router.refresh 会清除 router 缓存并重新从服务器获取当前路由和布局的数据
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (error) {
      toast.error("发生错误，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-2xl border border-border/50 bg-card/50 backdrop-blur-xl">
      <CardHeader className="pb-0 pt-8">
        <div className="h-1 w-12 bg-primary rounded-full mb-6" />
      </CardHeader>
      <CardContent className="pt-2 pb-8 px-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 group">
            <Label htmlFor="username" className="text-muted-foreground group-focus-within:text-primary transition-colors">
              管理员账号
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                <User className="w-4 h-4" />
              </div>
              <Input
                id="username"
                type="text"
                placeholder="请输入您的账号"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 h-12 bg-background/50 border-border/50 focus-visible:ring-1 focus-visible:ring-primary/50 transition-all"
              />
            </div>
          </div>
          
          <div className="space-y-2 group">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-muted-foreground group-focus-within:text-primary transition-colors">
                访问密码
              </Label>
            </div>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                <LockKeyhole className="w-4 h-4" />
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="pl-10 h-12 bg-background/50 border-border/50 focus-visible:ring-1 focus-visible:ring-primary/50 transition-all"
              />
            </div>
          </div>
          
          <Button 
            type="submit" 
            className="w-full h-12 mt-4 text-base font-medium shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-[0.98] cursor-pointer transition-colors" 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                正在验证身份...
              </>
            ) : (
              "登 录"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}