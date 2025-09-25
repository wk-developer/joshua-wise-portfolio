import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Github, Linkedin, Mail, X, Instagram, Youtube, MessageCircle, Globe, Hash, Gamepad2, Facebook, Phone, MessageSquare, BookOpen } from "lucide-react"
import { FaXTwitter } from "react-icons/fa6";

export default function LinkTree() {
  const links = [
    {
      name: "GitHub",
      url: "https://github.com/wk-developer",
      icon: Github,
      description: "Check out my code and projects"
    },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/joshua-azubuike-73665a275",
      icon: Linkedin,
      description: "Connect with me professionally"
    },
    {
      name: "Email",
      url: "mailto:Joshuawise@gmail.com",
      icon: Mail,
      description: "Send me an email"
    },
    {
      name: "X",
      url: "https://x.com/WkPlayGames?t=Yi3Q6p8KXxCwaT-Ye7efTQ&s=03",
      icon: FaXTwitter,
      description: "Follow me on X"
    },
    {
      name: "Instagram",
      url: "https://www.instagram.com/wkplaygames?igsh=MWNveWxkNjI0YXl3dA==",
      icon: Instagram,
      description: "Follow me on Instagram"
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/channel/UCuxYS741Sp_d4-Apx9ojX2g",
      icon: Youtube,
      description: "Watch my tutorials and content"
    },
    {
      name: "Discord",
      url: "https://discord.gg/2enSv6cYfr",
      icon: MessageCircle,
      description: "Join our community server"
    },
    {
      name: "Portfolio",
      url: "../",
      icon: Globe,
      description: "Visit my personal website"
    },
    {
      name: "Reddit",
      url: "https://www.reddit.com/user/wkplaygames/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button",
      icon: Hash,
      description: "Join the discussion on Reddit"
    },
    {
      name: "itch.io",
      url: "https://wk-dev.itch.io/",
      icon: Gamepad2,
      description: "Check out my games on itch.io"
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/share/1EqBtBuJx2/",
      icon: Facebook,
      description: "Connect with me on Facebook"
    },
    {
      name: "WhatsApp",
      url: "https://chat.whatsapp.com/FUkvRodzDdqIn2zCWmMrRm",
      icon: Phone,
      description: "Chat with me on WhatsApp"
    },
    {
      name: "Threads",
      url: "https://www.threads.net/@wkplaygames",
      icon: MessageSquare,
      description: "Follow me on Threads"
    },
    {
      name: "Udemy",
      url: "https://www.udemy.com/course/learn-how-to-make-games-with-your-smartphone/#:~:text=From%20understanding%20the%20basics%20of,games%20using%20just%20their%20phone.",
      icon: BookOpen,
      description: "Learn from my courses on Udemy"
    }
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-sky-100/80 via-sky-200/40 to-sky-300/20" />
      <div className="relative z-10 max-w-md w-full space-y-6">
        <div className="text-center space-y-4">
          <Avatar className="w-24 h-24 mx-auto  border-primary/20 rounded-xl">
            <AvatarImage src="/Wiseking brand logo 1_1.jpeg" alt="Joshua Wise" className="rounded-xl" />
            <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground rounded-xl">WK</AvatarFallback>
          </Avatar>
          <div className="space-y-2">
          <a href="../">
            <h1 className="text-3xl font-bold text-primary">Wiseking</h1></a>
            <p className="text-muted-foreground text-lg">Full Stack Developer & Game Designer</p>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Building innovative web applications and indie games. Passionate about creating meaningful digital experiences.
            </p>
          </div>
        </div>

        {/* Social Stats */}
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl font-bold text-primary">500+</div>
            <div className="text-sm text-muted-foreground">Projects</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl font-bold text-primary">10K+</div>
            <div className="text-sm text-muted-foreground">Followers</div>
          </div>
        </div>

        <div className="space-y-4">
          {links.map((link) => (
            <Button
              key={link.name}
              variant="outline"
              className="w-full h-auto p-4 flex items-center gap-4 hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg group justify-start"
              asChild
            >
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 w-full">
                <link.icon className="w-6 h-6 flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <div className="text-left flex-1 min-w-0">
                  <div className="font-semibold truncate">{link.name}</div>
                  <div className="text-sm opacity-80 truncate">{link.description}</div>
                </div>
              </a>
            </Button>
          ))}
        </div>

        <div className="text-center space-y-2 text-sm text-muted-foreground">
          <p>Thanks for visiting! 🚀</p>
          <div className="flex flex-col space-y-1">
            <p>Love Building ❤️ Always Learning</p>
            <p>© 2025 Wiseking. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  )
}