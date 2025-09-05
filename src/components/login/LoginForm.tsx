import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CircleX } from "lucide-react";
import {
  IconLock,
  IconMail,
  IconMailFilled,
  IconLockFilled,
  IconLockOpen,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import useApi from "@/hooks/useApi";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const appVersion = import.meta.env.VITE_APP_VERSION || "0.0.0";

export default function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [formType, setFormType] = useState<
    "login" | "forgot" | "signup" | "reset"
  >("login");
  const api = useApi();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isMailFocused, setIsMailFocused] = useState(false);
  const [isPassFocused, setIsPassFocused] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resetCode, setResetCode] = useState("");

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email) {
      toast.error("Validation Error", {
        description: "Please enter your email.",
      });
      setLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Validation Error", {
        description:
          "The email address is invalid. Please provide a valid email.",
      });
      setLoading(false);
      return;
    }

    try {
      const response = await api.post.forgotPassword(email);
      if (response.success) {
        toast.success("Reset Code Sent", {
          description: "Please check your email for the reset code.",
        });
        setFormType("reset");
      } else {
        setError(`Error ${response.statusCode}: ${response.message}`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || "Unknown error occurred";
        setError(`Error ${statusCode}: ${message}`);
      } else {
        console.error("Unexpected error:", err);
        setError(
          "Server is not responding. Please try again in a few minutes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password || !confirmPassword) {
      toast.error("Validation Error", {
        description: "Please fill in all fields.",
      });
      setLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Validation Error", {
        description:
          "The email address is invalid. Please provide a valid email.",
      });
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Validation Error", {
        description: "Passwords do not match. Please confirm your password.",
      });
      setLoading(false);
      return;
    }

    try {
      const result = await api.post.signUp(email, password);
      if (result.success) {
        toast.success("Registration Successful", {
          description: result.message,
        });
        setShowConfirmationModal(true);
        setEmail(email);
        setPassword("");
        setConfirmPassword("");
      } else {
        setError(`Error ${result.statusCode}: ${result.message}`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || "Unknown error occurred";
        setError(`Error ${statusCode}: ${message}`);
      } else {
        console.error("Unexpected error:", err);
        setError(
          "Server is not responding. Please try again in a few minutes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    console.log(
      "Confirming registration with email:",
      email,
      "and code:",
      confirmationCode
    );

    try {
      const response = await api.post.confirmRegistration(
        email,
        confirmationCode
      );
      if (response.success) {
        toast.success("Email Confirmed", { description: response.message });
        setShowConfirmationModal(false);
        setFormType("login");
        setConfirmationCode("");
        setEmail("");
      } else {
        setError(`Error ${response.statusCode}: ${response.message}`);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !resetCode || !newPassword) {
      toast.error("Validation Error", {
        description: "Please fill in all fields.",
      });
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Validation Error", {
        description: "Password must be at least 6 characters long.",
      });
      setLoading(false);
      return;
    }

    try {
      const response = await api.post.confirmForgotPassword(
        email,
        resetCode,
        newPassword
      );
      if (response.success) {
        toast.success("Password Reset Successful", {
          description: "Your password has been reset successfully.",
        });
        setFormType("login");
        setEmail("");
        setResetCode("");
        setNewPassword("");
      } else {
        setError(`Error ${response.statusCode}: ${response.message}`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || "Unknown error occurred";
        setError(`Error ${statusCode}: ${message}`);
      } else {
        console.error("Unexpected error:", err);
        setError(
          "Server is not responding. Please try again in a few minutes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      toast.error("Validation Error", {
        description: "Please fill in all fields.",
      });
      setLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Validation Error", {
        description:
          "The email address is invalid. Please provide a valid email.",
      });
      setLoading(false);
      return;
    }

    try {
      const response = await api.post.login(email, password);

      if (response.success) {
        const { idToken, refreshToken } = response.data;
        login({ accessToken: idToken, refreshToken });

        toast.success("Login Successful", {
          description: "You have been logged in successfully.",
        });
        navigate("/dashboard");
      } else {
        setError(`Error ${response.statusCode}: ${response.message}`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const statusCode = err.response?.status || 500;
        const message = err.response?.data?.message || "Unknown error occurred";
        setError(`Error ${statusCode}: ${message}`);
      } else {
        console.error("Unexpected error:", err);
        setError(
          "Server is not responding. Please try again in a few minutes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPassword("");
    setConfirmPassword("");
    setError("");
  }, [formType]);

  const renderForm = () => {
    switch (formType) {
      case "login":
        return (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 transition-all"
                      size={20}
                    />
                  ) : isMailFocused ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconMail
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={email}
                    onFocus={() => setIsMailFocused(true)}
                    onBlur={() => setIsMailFocused(false)}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(
                      "pl-10 transition-all placeholder:text-sm placeholder:truncate",
                      email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                        ? "border-red-500 focus:ring-2 focus:ring-opacity-50  bg-red-300 focus:ring-red-500 hover:border-red-500"
                        : "border-gray-300 focus:ring-2 focus:ring-opacity-50  bg-white focus:ring-primary hover:border-primary"
                    )}
                    required
                  />
                </div>
                {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                  <p className="text-xs text-red-500 mt-1">
                    Please enter a valid email address.
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <button
                    type="button"
                    onClick={() => setFormType("forgot")}
                    className="ml-auto text-sm font-medium text-purple-800 hover:text-purple-600 transition-colors"
                  >
                    Forgot your password?
                  </button>
                </div>
                <div className="relative group">
                  {isPassFocused ? (
                    <IconLockFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconLock
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onFocus={() => setIsPassFocused(true)}
                    onBlur={() => setIsPassFocused(false)}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 hover:border-primary"
                    required
                  />
                </div>
              </div>
              {error && (
                <Alert variant="destructive">
                  <CircleX className="h-4 w-4" />
                  <AlertTitle>
                    {error.startsWith("Error") ? error.split(":")[0] : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {error.startsWith("Error")
                      ? error.split(":").slice(1).join(":").trim()
                      : error}
                  </AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" className="text-white" />
                    <span>Logging In...</span>
                  </div>
                ) : (
                  "Login"
                )}
              </Button>
              <div className="text-center text-sm">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setFormType("signup")}
                  className="text-sm font-medium text-purple-800 hover:text-purple-600 transition-colors"
                >
                  Sign up
                </button>
              </div>
            </div>
          </form>
        );

      case "forgot":
        return (
          <form onSubmit={handleForgotPassword}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 transition-all"
                      size={20}
                    />
                  ) : isMailFocused ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconMail
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email to recover your account"
                    value={email}
                    onFocus={() => setIsMailFocused(true)}
                    onBlur={() => setIsMailFocused(false)}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(
                      "pl-10 transition-all placeholder:text-sm placeholder:truncate",
                      email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                        ? "border-red-500 focus:ring-2 focus:ring-opacity-50 bg-red-300 focus:ring-red-500 hover:border-red-500"
                        : "border-gray-300 focus:ring-2 focus:ring-opacity-50 bg-white focus:ring-primary hover:border-primary"
                    )}
                    required
                  />
                </div>
                {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                  <p className="text-xs text-red-500 mt-1">
                    Please enter a valid email address.
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full">
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    <span>Sending...</span>
                  </div>
                ) : (
                  "Send Recovery Mail"
                )}
              </Button>
              {error && (
                <Alert variant="destructive">
                  <CircleX className="h-4 w-4" />
                  <AlertTitle>
                    {error.startsWith("Error") ? error.split(":")[0] : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {error.startsWith("Error")
                      ? error.split(":").slice(1).join(":").trim()
                      : error}
                  </AlertDescription>
                </Alert>
              )}
              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={() => setFormType("login")}
                  className="text-sm font-medium text-purple-800 hover:text-purple-600 transition-colors"
                >
                  Back to login
                </button>
              </div>
            </div>
          </form>
        );

      case "signup":
        return (
          <form onSubmit={handleSignUp}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 transition-all"
                      size={20}
                    />
                  ) : isMailFocused ? (
                    <IconMailFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconMail
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onFocus={() => setIsMailFocused(true)}
                    onBlur={() => setIsMailFocused(false)}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(
                      "pl-10 transition-all placeholder:text-sm placeholder:truncate",
                      email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                        ? "border-red-500 focus:ring-2 focus:ring-opacity-50  bg-red-300 focus:ring-red-500 hover:border-red-500"
                        : "border-gray-300 focus:ring-2 focus:ring-opacity-50  bg-white focus:ring-primary hover:border-primary"
                    )}
                    required
                  />
                </div>
                {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                  <p className="text-xs text-red-500 mt-1">
                    Please enter a valid email address.
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  {isPassFocused ? (
                    <IconLockFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconLock
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onFocus={() => setIsPassFocused(true)}
                    onBlur={() => setIsPassFocused(false)}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 hover:border-primary placeholder:text-sm"
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  {confirmPassword ? (
                    password === confirmPassword ? (
                      <IconLockFilled
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-500 transition-all"
                        size={20}
                      />
                    ) : (
                      <IconLockOpen
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 transition-all"
                        size={20}
                      />
                    )
                  ) : (
                    <IconLockOpen
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={cn(
                      "pl-10 transition-all placeholder:text-sm placeholder:truncate",
                      confirmPassword
                        ? password === confirmPassword
                          ? "border-green-500 focus:ring-2 focus:ring-opacity-50  bg-green-300 focus:ring-green-500"
                          : "border-red-500 focus:ring-2 focus:ring-opacity-50  bg-red-300 focus:ring-red-500"
                        : "border-gray-300  focus:ring-2 focus:ring-opacity-50 focus:ring-primary"
                    )}
                    required
                  />
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">
                    Passwords do not match.
                  </p>
                )}
              </div>
              {error && (
                <Alert variant="destructive">
                  <CircleX className="h-4 w-4" />
                  <AlertTitle>
                    {error.startsWith("Error") ? error.split(":")[0] : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {error.startsWith("Error")
                      ? error.split(":").slice(1).join(":").trim()
                      : error}
                  </AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full">
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Create account"
                )}
              </Button>
              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={() => setFormType("login")}
                  className="text-sm font-medium text-purple-800 hover:text-purple-600 transition-colors"
                >
                  Back to login
                </button>
              </div>
            </div>
          </form>
        );

      case "reset":
        return (
          <form onSubmit={handleResetPassword}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="resetCode">Reset Code</Label>
                <Input
                  id="resetCode"
                  type="text"
                  placeholder="Enter the code sent to your email"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  {isPassFocused ? (
                    <IconLockFilled
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary transition-all"
                      size={20}
                    />
                  ) : (
                    <IconLock
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 transition-all"
                      size={20}
                    />
                  )}
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter your new password"
                    value={newPassword}
                    onFocus={() => setIsPassFocused(true)}
                    onBlur={() => setIsPassFocused(false)}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 hover:border-primary"
                    required
                  />
                </div>
              </div>
              {error && (
                <Alert variant="destructive">
                  <CircleX className="h-4 w-4" />
                  <AlertTitle>
                    {error.startsWith("Error") ? error.split(":")[0] : "Error"}
                  </AlertTitle>
                  <AlertDescription>
                    {error.startsWith("Error")
                      ? error.split(":").slice(1).join(":").trim()
                      : error}
                  </AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    <span>Resetting Password...</span>
                  </div>
                ) : (
                  "Reset Password"
                )}
              </Button>
              <div className="text-center text-sm">
                <button
                  type="button"
                  onClick={() => setFormType("login")}
                  className="text-sm font-medium text-purple-800 hover:text-purple-600 transition-colors"
                >
                  Back to login
                </button>
              </div>
            </div>
          </form>
        );
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="hover:border-primary hover:border-opacity-50">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">
            {formType === "login" && "Welcome back"}
            {formType === "forgot" && "Forgot Password"}
            {formType === "signup" && "Create an Account"}
            {formType === "reset" && "Reset Password"}
          </CardTitle>
          {formType === "login" && (
            <CardDescription>
              Enter your email and password to access your account
            </CardDescription>
          )}
          {formType === "forgot" && (
            <CardDescription>
              Enter your email to recover your account
            </CardDescription>
          )}
          {formType === "signup" && (
            <CardDescription>Create a new account</CardDescription>
          )}
          {formType === "reset" && (
            <CardDescription>Enter your new password</CardDescription>
          )}
        </CardHeader>
        <CardContent>{renderForm()}</CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded-md">
            { appVersion }
          </p>
        </CardFooter>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:hover:text-purple-800 [&_a]:transition-colors">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </div>
      <div className="text-center text-xs text-muted-foreground mt-4">
        Copyright © 2025 Oriane Inc.
      </div>

      <Dialog
        open={showConfirmationModal}
        onOpenChange={() => setShowConfirmationModal(false)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Your Email</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleConfirmRegistration}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="confirmationCode">Confirmation Code</Label>
                <Input
                  id="confirmationCode"
                  type="text"
                  placeholder="Enter the code sent to your email"
                  value={confirmationCode}
                  onChange={(e) => setConfirmationCode(e.target.value)}
                  required
                />
              </div>
              {error && (
                <Alert variant="destructive">
                  <CircleX className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Confirming..." : "Confirm Email"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
