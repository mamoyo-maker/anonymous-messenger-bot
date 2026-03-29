import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useRegisterUser } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Copy, CheckCircle2, ArrowRight, UserPlus, Shield, Zap } from "lucide-react";

export function Home() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const { toast } = useToast();
  
  const registerMutation = useRegisterUser();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.length < 2 || pin.length < 4) {
      toast({
        title: "Invalid Input",
        description: "Username must be at least 2 chars, PIN at least 4 chars.",
        variant: "destructive",
      });
      return;
    }

    registerMutation.mutate(
      { data: { username, pin } },
      {
        onSuccess: () => {
          toast({
            title: "Success!",
            description: "Your anonymous inbox is ready.",
          });
        },
        onError: () => {
          toast({
            title: "Registration Failed",
            description: "Username might already be taken. Try a different one.",
            variant: "destructive",
          });
        }
      }
    );
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center min-h-[calc(100vh-16rem)]">
      
      {/* Left Column: Hero Copy & Image */}
      <div className="flex flex-col gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Now Live for Students
          </div>
          <h1 className="text-5xl sm:text-6xl font-display font-extrabold leading-[1.1] text-foreground mb-6">
            We as the ZOU SRC are here to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">listen.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Share your queries with us securely and anonymously.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {[
            { icon: Shield, text: "100% Anonymous for senders" },
            { icon: Zap, text: "Instant delivery to your inbox" },
            { icon: UserPlus, text: "No sign-up required to send" },
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-4 text-foreground font-medium">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                <feature.icon className="w-5 h-5" />
              </div>
              {feature.text}
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Interactive Card */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 blur-3xl rounded-[3rem] -z-10" />
        
        <div className="bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {!registerMutation.data ? (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-2xl font-display font-bold mb-2">Claim your link</h3>
                <p className="text-muted-foreground mb-8">Set up your username and a secure PIN to view your messages later.</p>
                
                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Choose a Username</label>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 text-muted-foreground font-medium">@</span>
                      <input 
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-background border-2 border-border/60 text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                        placeholder="john_doe"
                        maxLength={30}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Secret PIN</label>
                    <input 
                      type="password"
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border/60 text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                      placeholder="4 to 8 digits"
                      maxLength={8}
                      required
                    />
                    <p className="text-xs text-muted-foreground">Don't forget this! You need it to read your messages.</p>
                  </div>

                  <button 
                    type="submit"
                    disabled={registerMutation.isPending}
                    className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {registerMutation.isPending ? "Creating..." : "Create Inbox"}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <div className="w-20 h-20 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-3xl font-display font-bold mb-3">You're all set!</h3>
                <p className="text-muted-foreground mb-8">Share this link anywhere to start receiving anonymous messages.</p>
                
                <div className="bg-secondary/50 rounded-2xl p-4 mb-4 border border-border/50">
                  <p className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Your Public Link</p>
                  <div className="flex items-center gap-2 bg-background border border-border rounded-xl p-2">
                    <div className="flex-1 truncate text-left px-2 font-mono text-sm text-foreground">
                      {window.location.origin}/u/{registerMutation.data.username}
                    </div>
                    <button 
                      onClick={() => handleCopy(`${window.location.origin}/u/${registerMutation.data.username}`)}
                      className="p-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="bg-secondary/50 rounded-2xl p-4 mb-8 border border-border/50">
                  <p className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Secret Token Link</p>
                  <div className="flex items-center gap-2 bg-background border border-border rounded-xl p-2">
                    <div className="flex-1 truncate text-left px-2 font-mono text-sm text-foreground">
                      {window.location.origin}/t/{registerMutation.data.uniqueToken}
                    </div>
                    <button 
                      onClick={() => handleCopy(`${window.location.origin}/t/${registerMutation.data.uniqueToken}`)}
                      className="p-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <Link href="/inbox">
                  <button className="w-full py-4 rounded-xl font-bold text-lg bg-foreground text-background shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2">
                    Go to Inbox <ArrowRight className="w-5 h-5" />
                  </button>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
