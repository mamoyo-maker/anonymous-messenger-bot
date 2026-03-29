import { useState } from "react";
import { useRoute } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetUserProfile, useSendMessage } from "@workspace/api-client-react";
import { Send, CheckCircle2, User, Loader2 } from "lucide-react";

export function SendMessage() {
  const [, params] = useRoute("/u/:username");
  const username = params?.username ?? "";
  
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);

  const { data: profile, isLoading, error } = useGetUserProfile(username);
  const sendMutation = useSendMessage();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !username) return;

    sendMutation.mutate(
      { data: { recipientUsername: username, body: message } },
      {
        onSuccess: () => {
          setIsSent(true);
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Looking up user...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-20 h-20 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-6">
          <User className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-3xl font-display font-bold mb-4">User not found</h2>
        <p className="text-muted-foreground">The username @{username} doesn't exist or was mistyped.</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-10 sm:py-20">
      <div className="bg-card border border-border shadow-xl rounded-3xl p-6 sm:p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent" />
        
        <AnimatePresence mode="wait">
          {!isSent ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center mb-4 border-4 border-background shadow-md">
                  <span className="text-3xl font-display font-bold text-primary uppercase">
                    {profile.username.charAt(0)}
                  </span>
                </div>
                <h2 className="text-2xl font-display font-bold">Send to @{profile.username}</h2>
                <p className="text-muted-foreground mt-2 font-medium">
                  {profile.messageCount === 0 
                    ? "Be the first to send a message!" 
                    : `${profile.messageCount} messages received so far`}
                </p>
              </div>

              <form onSubmit={handleSend} className="space-y-6">
                <div className="relative">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type something nice (or completely unhinged)... They won't know it's you."
                    className="w-full min-h-[160px] p-5 rounded-2xl bg-secondary/50 border-2 border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all resize-y text-lg"
                    required
                    maxLength={1000}
                  />
                  <div className="absolute bottom-4 right-4 text-xs text-muted-foreground font-mono">
                    {message.length}/1000
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={sendMutation.isPending || !message.trim()}
                  className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendMutation.isPending ? (
                    "Sending..."
                  ) : (
                    <>Send Anonymously <Send className="w-5 h-5" /></>
                  )}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-10"
            >
              <div className="w-24 h-24 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-3xl font-display font-bold mb-4">Sent Successfully!</h3>
              <p className="text-muted-foreground mb-10 text-lg">Your secret is safe. They have no idea it was you.</p>
              
              <button 
                onClick={() => {
                  setMessage("");
                  setIsSent(false);
                }}
                className="px-8 py-3 rounded-xl font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              >
                Send another message
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
