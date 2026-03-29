import { Link, useLocation } from "wouter";
import { Inbox, User } from "lucide-react";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <img
              src="/images/zou-src-logo.png"
              alt="ZOU SRC Logo"
              className="w-10 h-10 object-contain group-hover:scale-105 transition-transform duration-300"
            />
            <span className="font-display font-bold text-xl tracking-tight">ZOU SRC HELPDESK</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link 
              href="/" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                location === "/" 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Register</span>
            </Link>
            <Link 
              href="/inbox" 
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                location === "/inbox" 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span className="hidden sm:inline">Inbox</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground z-10">
        <p>© {new Date().getFullYear()} ZOU SRC HELPDESK. Share your thoughts securely.</p>
      </footer>
    </div>
  );
}
