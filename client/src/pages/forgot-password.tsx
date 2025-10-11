import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Mail, AlertCircle, CheckCircle } from "lucide-react";

export default function ForgotPassword() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetLink, setResetLink] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResetLink("");
    setIsLoading(true);

    try {
      const data: any = await apiRequest("POST", "/api/auth/forgot-password", { email });
      
      if (data.success) {
        // Password reset requested successfully
        // Show message directing user to contact admin
        setError(data.message);
      } else {
        setError("Failed to process password reset request. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(resetLink);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/login")}
              className="mr-2"
              data-testid="button-back-to-login"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Button>
          </div>
          <CardTitle className="text-2xl font-bold">Forgot Password</CardTitle>
          <CardDescription>
            Enter your email address and we'll generate a password reset link
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!resetLink ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                    disabled={isLoading}
                    data-testid="input-email"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive" data-testid="alert-error">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="button-generate-reset-link"
              >
                {isLoading ? "Generating..." : "Generate Reset Link"}
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" data-testid="alert-success">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Password reset link generated successfully!
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>Reset Link</Label>
                <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-md break-all text-sm">
                  {resetLink}
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={copyToClipboard}
                    variant="outline"
                    className="flex-1"
                    data-testid="button-copy-link"
                  >
                    Copy Link
                  </Button>
                  <Button
                    onClick={() => setLocation(resetLink.split(window.location.origin)[1])}
                    className="flex-1"
                    data-testid="button-use-link"
                  >
                    Use Link
                  </Button>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                <p className="mb-2">⚠️ Important Notes:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>This link expires in 1 hour</li>
                  <li>Share this link securely with the user</li>
                  <li>The link can only be used once</li>
                </ul>
              </div>

              <Button
                onClick={() => {
                  setResetLink("");
                  setEmail("");
                }}
                variant="outline"
                className="w-full"
                data-testid="button-generate-another"
              >
                Generate Another Link
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
