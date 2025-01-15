import React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import LoginForm from "@/components/login/LoginForm";
import { Toaster } from "@/components/ui/toaster";

const LoginPage: React.FC = () => {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <a
          href="https://www.oriane.xyz/"
          className="flex items-center gap-1 self-center font-medium"
          target="_blank"
        >
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Avatar className="overflow-hidden h-4 w-4">
              <AvatarImage src="src/assets/icon2.png" alt="Oriane Logo" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </div>
          Oriane Inc.
        </a>
        <LoginForm />
        <Toaster />
      </div>
    </div>
  );
};

export default LoginPage;
