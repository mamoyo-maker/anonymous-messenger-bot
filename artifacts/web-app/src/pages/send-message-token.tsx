import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useSendMessage, useGetUserByToken } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Send, CheckCircle2, Ghost, ArrowLeft, Loader2 } from "lucide-react";

export function SendMessageToken() {
  const { token } = useParams<{ token: string }>();
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const { data: profile, isLoading, isError } = useGetUserByToken(token ?? "", {
    query: {
      queryKey: ["getUserByToken", token ?? ""],
      enabled: !!token,
    },
  });

  const sendMutation = useSendMessage();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !profile) return;

    sendMutation.mutate(
      { data: { recipientUsername: profile.username, body: message.trim() } },
      {
        onSuccess: () => {
          setSent(true);
        },
        onError: () => {
          toast({
            title: "Failed to send",
            description: "Something went wrong. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto text-center py-20 flex flex-col items-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-md mx-auto text-center py-20 flex flex-col items-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <Ghost className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Link Not Found</h2>
        <p className="text-muted-foreground mb-8">
          This link is invalid or no longer active.
        </p>
        <Link href="/">
          <button className="px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Go Home
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-8">
      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div
            key="send"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="bg-card border border-border/50 shadow-xl rounded-3xl overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-primary to-primary/60" />
              <div className="p-8 sm:p-10 text-center">
                <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary text-3xl font-bold">
                  {profile.username[0].toUpperCase()}
                </div>
                <h2 className="text-2xl font-bold mb-1">Send to @{profile.username}</h2>
                <p className="text-muted-foreground text-sm mb-6">
                  {profile.messageCount} message{profile.messageCount !== 1 ? "s" : ""} received so far
                </p>

                <form onSubmit={handleSend} className="text-left space-y-4">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full h-36 px-4 py-3 rounded-xl bg-background border-2 border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                    placeholder="Type something nice (or completely unhinged)... They won't know it's you."
                    maxLength={1000}
                    required
                  />
                  <div className="text-right text-xs text-muted-foreground">{message.length}/1000</div>
                  <button
                    type="submit"
                    disabled={sendMutation.isPending || !message.trim()}
                    className="w-full py-4 rounded-xl font-bold text-lg bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                    {sendMutation.isPending ? "Sending..." : "Send Anonymously"}
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border/50 shadow-xl rounded-3xl p-10 text-center"
          >
            <div className="w-20 h-20 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Message sent!</h3>
            <p className="text-muted-foreground mb-8">Your anonymous message was delivered. They'll never know it was you.</p>
            <button
              onClick={() => { setMessage(""); setSent(false); }}
              className="px-6 py-3 rounded-xl font-bold bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
            >
              Send Another
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
