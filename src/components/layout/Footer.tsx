import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Logo } from './Logo';
import { Modal } from '@/components/common/Modal';
import { NewsletterForm } from '@/components/common/NewsletterForm';
import { useState } from 'react';

const socials = [
  { label: 'Twitter', icon: Twitter },
  { label: 'Instagram', icon: Instagram },
  { label: 'LinkedIn', icon: Linkedin },
  { label: 'GitHub', icon: Github },
];

export function Footer() {
  const [legal, setLegal] = useState<'privacy' | 'terms' | 'about' | 'contact' | null>(null);

  return (
    <footer className="border-t border-white/5 bg-base-100 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-400">
              Your Body. Your Goals. Your AI Coach. Train smarter with personalized workouts, nutrition and progress tracking.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map(({ label, icon: Icon }) => (
                <button key={label} onClick={() => setLegal('contact')} aria-label={label} className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-lime-400/40 hover:text-lime-400">
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold">Product</h4>
            <div className="space-y-2.5 text-sm text-gray-400">
              <button onClick={() => document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' })} className="block hover:text-lime-400">Features</button>
              <button onClick={() => document.querySelector('#workouts')?.scrollIntoView({ behavior: 'smooth' })} className="block hover:text-lime-400">Workouts</button>
              <button onClick={() => document.querySelector('#nutrition')?.scrollIntoView({ behavior: 'smooth' })} className="block hover:text-lime-400">Nutrition</button>
              <Link to="/register" className="block hover:text-lime-400">Get Started</Link>
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold">Company</h4>
            <div className="space-y-2.5 text-sm text-gray-400">
              <button onClick={() => setLegal('about')} className="block hover:text-lime-400">About</button>
              <button onClick={() => setLegal('contact')} className="block hover:text-lime-400">Contact</button>
              <button onClick={() => setLegal('privacy')} className="block hover:text-lime-400">Privacy Policy</button>
              <button onClick={() => setLegal('terms')} className="block hover:text-lime-400">Terms</button>
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold">Get in touch</h4>
            <p className="text-sm text-gray-400">Questions? We usually reply within 24 hours.</p>
            <a href="mailto:hello@fitpilot.ai" className="mt-3 inline-block text-sm font-medium text-lime-400 hover:underline">hello@fitpilot.ai</a>
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Newsletter</p>
              <NewsletterForm />
            </div>
            <Link to="/login" className="btn-outline-lime mt-4 !py-2 text-sm">Open Dashboard</Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FitPilot AI. All rights reserved.</p>
          <p>General fitness information only — not medical advice.</p>
        </div>
      </div>

      <Modal open={legal !== null} onClose={() => setLegal(null)} title={legal === 'privacy' ? 'Privacy Policy' : legal === 'terms' ? 'Terms of Service' : legal === 'about' ? 'About FitPilot AI' : 'Contact Us'} size="md">
        {legal === 'privacy' && (
          <div className="space-y-3 text-sm leading-relaxed text-gray-400">
            <p>We store your profile, workout logs, meal diary and preferences locally in your browser using LocalStorage. Data never leaves your device unless you explicitly connect a backend such as Firebase.</p>
            <p>We do not sell personal data. If Firebase is configured, authentication and cloud sync are handled by Firebase under its own privacy terms.</p>
            <p>You can clear all local data at any time from Settings → Account Settings.</p>
          </div>
        )}
        {legal === 'terms' && (
          <div className="space-y-3 text-sm leading-relaxed text-gray-400">
            <p>FitPilot AI provides general fitness and nutrition information for educational purposes. It is not a medical device and does not provide medical advice, diagnosis or treatment.</p>
            <p>Always consult a qualified healthcare professional before beginning a new exercise or nutrition program. Results vary by individual.</p>
            <p>Demo accounts and sample data are provided for product demonstration purposes only.</p>
          </div>
        )}
        {legal === 'about' && (
          <p className="text-sm leading-relaxed text-gray-400">FitPilot AI is a modern fitness planning platform that builds personalized workout and nutrition plans from your goals, experience, schedule and equipment. Our mission is to make expert-style guidance accessible to everyone.</p>
        )}
        {legal === 'contact' && (
          <div className="space-y-3 text-sm text-gray-400">
            <p>Email: <a href="mailto:hello@fitpilot.ai" className="text-lime-400 hover:underline">hello@fitpilot.ai</a></p>
            <p>Support: <a href="mailto:support@fitpilot.ai" className="text-lime-400 hover:underline">support@fitpilot.ai</a></p>
            <p>Follow us on Twitter, Instagram and LinkedIn for training tips and product updates.</p>
          </div>
        )}
      </Modal>
    </footer>
  );
}
