import { Github, Linkedin, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-border py-8 bg-card/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">Built by Hamza - © 2025</p>
        <div className="flex items-center gap-4">
          <a aria-label="GitHub" href="https://github.com/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-muted transition-colors">
            <Github className="w-5 h-5" />
          </a>
          <a aria-label="LinkedIn" href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-muted transition-colors">
            <Linkedin className="w-5 h-5" />
          </a>
          <a aria-label="Email" href="mailto:contact@example.com" className="p-2 rounded-full hover:bg-muted transition-colors">
            <Mail className="w-5 h-5" />
          </a>
        </div>
      </div>
    </footer>
  )
}
