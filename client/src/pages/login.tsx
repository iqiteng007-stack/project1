import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Footer } from "@/components/layout/footer";
import logoImage from "@assets/Logo_1760195859004.png";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup form state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [bmdcRegistrationNumber, setBmdcRegistrationNumber] = useState("");
  const [role, setRole] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiRequest("POST", "/api/login", {
        email: loginEmail,
        password: loginPassword,
      });

      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
      
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: error.message || "Invalid email or password",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!role) {
      toast({
        variant: "destructive",
        title: "Role required",
        description: "Please select your role (Doctor or Executive)",
      });
      return;
    }

    if (role === "doctor" && !mobileNumber) {
      toast({
        variant: "destructive",
        title: "Mobile number required",
        description: "Doctors must provide a mobile number for verification",
      });
      return;
    }

    if (role === "doctor" && !bmdcRegistrationNumber) {
      toast({
        variant: "destructive",
        title: "BMDC Registration Number required",
        description: "Doctors must provide their BMDC registration number",
      });
      return;
    }

    setIsLoading(true);

    try {
      const fullMobileNumber = mobileNumber ? `+880${mobileNumber}` : undefined;
      
      const response = await apiRequest("POST", "/api/signup", {
        email: signupEmail,
        password: signupPassword,
        firstName,
        lastName,
        role,
        mobileNumber: fullMobileNumber,
        bmdcRegistrationNumber: role === "doctor" ? bmdcRegistrationNumber : undefined,
      });

      toast({
        title: "Account created!",
        description: role === "doctor" 
          ? "Please wait for administrator approval to access your account."
          : "Please wait for administrator approval to access your account.",
      });

      // Clear form
      setSignupEmail("");
      setSignupPassword("");
      setFirstName("");
      setLastName("");
      setMobileNumber("");
      setBmdcRegistrationNumber("");
      setRole("");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Signup failed",
        description: error.message || "Failed to create account",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-40 h-40 flex items-center justify-center">
            <img 
              src={logoImage} 
              alt="Department of Cardiology Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Patient Directory System</CardTitle>
            <CardDescription className="mt-2">
              Dhaka Medical College - Department of Cardiology
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin" data-testid="tab-signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup" data-testid="tab-signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleLogin} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    data-testid="input-login-email"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                    <Button
                      type="button"
                      variant="link"
                      className="px-0 text-sm h-auto"
                      onClick={() => setLocation("/forgot-password")}
                      data-testid="link-forgot-password"
                    >
                      Forgot password?
                    </Button>
                  </div>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    data-testid="input-login-password"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                  data-testid="button-signin"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name</Label>
                    <Input
                      id="first-name"
                      type="text"
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      data-testid="input-firstname"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input
                      id="last-name"
                      type="text"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      data-testid="input-lastname"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                    data-testid="input-signup-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                    data-testid="input-signup-password"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is-doctor"
                    checked={role === "doctor"}
                    onCheckedChange={(checked: boolean) => {
                      setRole(checked ? "doctor" : "user");
                      if (!checked) {
                        setMobileNumber("");
                        setBmdcRegistrationNumber("");
                      }
                    }}
                    data-testid="checkbox-doctor"
                  />
                  <Label 
                    htmlFor="is-doctor" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    I am a Doctor
                  </Label>
                </div>
                {role === "doctor" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="mobile-number">Mobile Number (Bangladesh)</Label>
                      <div className="flex gap-2">
                        <div className="flex items-center bg-secondary px-3 rounded-md border border-input">
                          <span className="text-sm font-medium">+880</span>
                        </div>
                        <Input
                          id="mobile-number"
                          type="tel"
                          placeholder="1712345678"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                          pattern="[0-9]{10}"
                          maxLength={10}
                          required
                          data-testid="input-mobile-number"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Enter 10-digit mobile number without country code
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bmdc-registration">BMDC Registration Number</Label>
                      <Input
                        id="bmdc-registration"
                        type="text"
                        placeholder="A-12345"
                        value={bmdcRegistrationNumber}
                        onChange={(e) => setBmdcRegistrationNumber(e.target.value.trim())}
                        pattern="[A-Za-z0-9-]+"
                        required
                        data-testid="input-bmdc-registration"
                      />
                      <p className="text-xs text-muted-foreground">
                        Enter your Bangladesh Medical & Dental Council registration number
                      </p>
                    </div>
                  </>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoading}
                  data-testid="button-signup"
                >
                  {isLoading ? "Creating Account..." : "Sign Up"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </div>
      <Footer />
    </div>
  );
}
