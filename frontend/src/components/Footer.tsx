"use client";
import Link from 'next/link';
import Image from 'next/image';
import React from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Twitter, Linkedin } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const Footer: React.FC = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const [year, setYear] = React.useState(2025);
  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const cols = [
    {
      heading: t('footer.tools'),
      links: [
        { label: 'AI CV Builder',       href: '/cv-builder'               },
        { label: 'PDF Merger',          href: '/pdf-merger'               },
        { label: 'Doc to PDF',          href: '/document-to-pdf'          },
        { label: 'PII Redactor',        href: '/redaction-tool'           },
        { label: 'Data Extractor',      href: '/extractor'                },
        { label: 'AI Doc Intelligence', href: '/ai-doc-intelligence'      },
      ],
    },
    {
      heading: t('footer.company'),
      links: [
        { label: 'About Us',   href: '/about'      },
        { label: 'Blog',       href: '/blogs'      },
        { label: 'Contact',    href: '/contact-us' },
        { label: 'Login',      href: '/login'      },
        { label: 'Register',   href: '/register'   },
      ],
    },
    {
      heading: t('footer.legal'),
      links: [
        { label: 'Terms of Service', href: '/terms'      },
        { label: 'Privacy Policy',   href: '/privacy'    },
        { label: 'Disclaimer',       href: '/disclaimer' },
      ],
    },
  ];

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 overflow-hidden" role="contentinfo">
      <div className="absolute inset-0 pointer-events-none -z-10 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.03),transparent_40%)]" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-20">
          
          {/* Brand & Newsletter Section */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-6">
              <button onClick={() => router.push('/')} className="flex items-center gap-3 font-black text-2xl text-white group scale-origin-left transition-transform active:scale-95 text-left">
                <div className="relative">
                  <Image src="/logo-new.jpg" alt="Brainhalf" width={36} height={36} className="w-9 h-9 object-contain rounded-xl transition-transform group-hover:rotate-12" />
                  <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                Brainhalf
              </button>
              <p className="text-base leading-relaxed text-slate-500 max-w-sm font-medium">
                {t('footer.mission')}
              </p>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              {[
                { icon: Twitter, href: 'https://x.com/kashifullah919', label: 'Twitter' },
                { icon: Linkedin, href: 'https://www.linkedin.com/company/brainhalf/', label: 'LinkedIn' },
              ].map((social) => (
                <a 
                  key={social.label}
                  href={social.href} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-11 h-11 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-800 hover:text-emerald-400 hover:border-emerald-500/30 transition-all hover:-translate-y-1 shadow-sm"
                >
                  <social.icon size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {cols.map(col => (
              <div key={col.heading} className="space-y-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-200">{col.heading}</h3>
                <ul className="space-y-4">
                  {col.links.map(l => (
                    <li key={l.label}>
                      <button
                        onClick={() => router.push(l.href)}
                        className="group flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-white transition-all text-left"
                      >
                        <div className="w-1 h-1 rounded-full bg-emerald-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                        {l.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-12 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium">
          <span className="text-slate-600">© {year} Brainhalf. {t('footer.rights')}</span>
          <span className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-500/80 backdrop-blur-sm">
            <ShieldCheck size={16} />
            {t('footer.processed')}
          </span>
        </div>
      </div>
    </footer>
  );
};
