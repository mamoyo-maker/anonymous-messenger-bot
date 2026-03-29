import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetInbox } from "@workspace/api-client-react";
import { formatDistanceToNow } from "date-fns";
import { Inbox as InboxIcon, Lock, Ghost } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Message = { id: number; body: string; createdAt: string | Date };

export function Inbox() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const inboxMutation = useGetInbox();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !pin) return;

    inboxMutation.mutate(
      { data: { username, pin } },
      {
        onSuccess: (data) => {
          // Sort messages reverse chronological
          const sorted = [...data.messages].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setMessages(sorted);
          setIsAuthenticated(true);
        },
        onError: () => {
          toast({
            title: "Access Denied",
            description: "Incorrect username or PIN.",
            variant: "destructive"
          });
        }
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-md mx-auto"
          >
            <div className="bg-card border border-border shadow-xl rounded-3xl p-8 sm:p-10">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-display font-bold mb-2">Access Inbox</h2>
              <p className="text-muted-foreground mb-8">Enter your credentials to read your anonymous messages.</p>

              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Username</label>
                  <input 
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                    placeholder="john_doe"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">PIN Code</label>
                  <input 
                    type="password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium tracking-widest text-xl"
                    placeholder="••••"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  disabled={inboxMutation.isPending}
                  className="w-full py-4 rounded-xl font-bold text-lg bg-foreground text-background shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70"
                >
                  {inboxMutation.isPending ? "Unlocking..." : "Unlock Inbox"}
                </button>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="inbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card border border-border shadow-sm rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                  <InboxIcon className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-display font-bold">@{username}'s Inbox</h1>
                  <p className="text-muted-foreground">{messages.length} total messages</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsAuthenticated(false);
                  setMessages([]);
                  setPin("");
                }}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/80 transition-colors text-sm"
              >
                Log Out
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="py-24 text-center border-2 border-dashed border-border rounded-3xl bg-secondary/20">
                <div className="w-20 h-20 mx-auto bg-muted rounded-full flex items-center justify-center mb-6">
                  <Ghost className="w-10 h-10 text-muted-foreground opacity-50" />
                </div>
                <h3 className="text-2xl font-display font-bold text-foreground mb-2">It's quiet... too quiet.</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  You haven't received any anonymous messages yet. Share your link to get started!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {messages.map((msg, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={msg.id}
                    className="bg-card border border-border/60 hover:border-border shadow-md hover:shadow-xl transition-all duration-300 rounded-3xl p-6 group"
                  >
                    <p className="text-lg text-foreground font-medium leading-relaxed whitespace-pre-wrap break-words">
                      "{msg.body}"
                    </p>
                    <div className="mt-6 pt-6 border-t border-border/50 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span className="bg-secondary px-3 py-1 rounded-full text-foreground/70">
                        Anonymous
                      </span>
                      <span>
                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
