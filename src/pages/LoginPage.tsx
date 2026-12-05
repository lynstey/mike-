import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useMakaoStore } from "@/src/lib/store";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

function normalizeKenyanPhone(raw: string): string {
  const cleaned = raw.replace(/\s+/g, "");
  if (/^0(7|1)\d{8}$/.test(cleaned)) {
    return `+254 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  return raw.trim();
}

function isValidPhone(raw: string): boolean {
  const cleaned = raw.replace(/\s+/g, "");
  return /^(\+254|0)(7|1)\d{8}$/.test(cleaned);
}

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useMakaoStore();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+254 712 345 678");
  const [password, setPassword] = useState("");

  const handleGoogleSignIn = () => {
    signIn({
      name: "Wanjiku Mwangi",
      email: "wanjiku.mwangi@gmail.com",
      phone: "+254 712 345 678",
      homeCounty: "Nairobi",
      verifiedPhone: true,
    });
    navigate("/account");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (!isValidPhone(phone)) {
      toast.error("Enter a valid Kenyan phone number (e.g. +254 712 345 678 or 0712345678).");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    const displayName =
      mode === "signup" && name.trim()
        ? name.trim()
        : email.split("@")[0].replace(/[._-]/g, " ");

    signIn({
      name: displayName.replace(/\b\w/g, (c) => c.toUpperCase()),
      email: email.trim(),
      phone: normalizeKenyanPhone(phone),
      homeCounty: "Nairobi",
      verifiedPhone: true,
    });
    navigate("/account");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Karibu to Makao
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in with Google, email, or your +254 mobile number.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-5 w-full"
          onClick={handleGoogleSignIn}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.24-.92 2.29-1.97 3v2.48h3.18c1.86-1.71 2.94-4.24 2.94-7.24 0-.41-.04-.82-.25-1.22Z"
            />
            <path
              fill="currentColor"
              d="M12.18 21.5c2.66 0 4.9-.88 6.53-2.38l-3.18-2.48c-.88.59-2.01.94-3.35.94-2.57 0-4.75-1.74-5.53-4.08H3.38v2.56A9.85 9.85 0 0 0 12.18 21.5Z"
            />
            <path
              fill="currentColor"
              d="M6.65 13.5a5.9 5.9 0 0 1 0-3.79V7.15H3.38a9.85 9.85 0 0 0 0 8.91l3.27-2.56Z"
            />
            <path
              fill="currentColor"
              d="M12.18 5.63c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.07 2.67 14.84 1.7 12.18 1.7a9.85 9.85 0 0 0-8.8 5.45l3.27 2.56c.78-2.34 2.96-4.08 5.53-4.08Z"
            />
          </svg>
          <span>Continue with Google</span>
        </Button>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          <span>or use email &amp; +254 phone</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value={mode} className="mt-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <Label htmlFor="auth-name">Full name</Label>
                  <Input
                    id="auth-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Brian Kiprop"
                    className="mt-1.5"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.co.ke"
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="auth-phone">Phone number (+254)</Label>
                <Input
                  id="auth-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  className="mt-1.5 tabular-nums"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Used for M-Pesa STK Push and host arrival alerts.
                </p>
              </div>

              <div>
                <Label htmlFor="auth-password">Password</Label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5"
                />
              </div>

              <Button type="submit" className="w-full">
                {mode === "signin" ? "Sign in" : "Create Makao account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
