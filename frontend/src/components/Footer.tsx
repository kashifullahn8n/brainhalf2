import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const cols = [
    {
      heading: t('footer.tools'),
      links: [
        { label: 'CV Builder',          href: '/cv-builder'               },
        { label: 'AI Career Strategist', href: '/cv-builder/edit'          },
        { label: 'PDF Merger',          href: '/pdf-merger'               },
        { label: 'Doc to PDF',          href: '/document-to-pdf'          },
        { label: 'PII Redactor',        href: '/redaction-tool'           },
        { label: 'Data Extractor',      href: '/extractor'                },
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
    <footer className="bg-slate-950 text-slate-400 relative overflow-hidden" role="contentinfo">
      
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 lg:gap-16 mb-16">
          
          {/* Brand column */}
          <div className="col-span-2 space-y-6">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 font-black text-xl text-white">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white text-sm font-black shadow-lg shadow-emerald-500/20">B</div>
              Brainhalf
            </button>
            <p className="text-sm leading-relaxed text-slate-500 max-w-xs font-medium">
              {t('footer.mission')}
            </p>
          </div>

          {/* Link columns */}
          {cols.map(col => (
            <div key={col.heading} className="col-span-1">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-5">{col.heading}</h3>
              <ul className="space-y-4">
                {col.links.map(l => (
                  <li key={l.label}>
                    <button
                      onClick={() => navigate(l.href)}
                      className="text-sm font-medium text-slate-500 hover:text-emerald-400 transition-colors text-left"
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800/80 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-600">
          <span>© {year} Brainhalf. {t('footer.rights')}</span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            {t('footer.processed')}
          </span>
        </div>
      </div>
    </footer>
  );
};
