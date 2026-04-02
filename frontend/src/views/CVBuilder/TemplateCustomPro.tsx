import React from "react";
import { TemplateProps } from "./types";
import { 
  User, Mail, Phone, MapPin, Linkedin, Github, 
  Briefcase, GraduationCap, Code, Globe, Trophy, Heart, PlusCircle 
} from "lucide-react";

/**
 * TemplateCustomPro: The high-performance dynamic rendering engine for Pro users.
 * Supports:
 * - Dynamic sidebar positioning (Left/Right/Disabled)
 * - Draggable/Reorderable sections
 * - Custom typography (Inter, Playfair Display, Space Grotesk)
 * - Custom brand colors
 */
const TemplateCustomPro: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as TemplateProps['data']['personalInfo'],
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
    hobbies = [],
    customFields = [],
    layout
  } = (data || {}) as TemplateProps['data'] & { layout?: any };

  // Professional Baseline Layout (Fallback)
  const activeLayout = layout || {
    templateId: 'custom-pro',
    sidebar: {
      enabled: true,
      position: 'left',
      width: '280px',
      backgroundColor: '#f8fafc',
      sections: ['personal', 'skills', 'languages', 'hobbies'],
    },
    main: {
      sections: ['summary', 'experience', 'education', 'projects', 'certifications', 'custom'],
    },
    style: {
      primaryColor: '#10b981',
      textColor: '#1e293b',
      fontFamily: 'Inter',
      fontSize: 'medium',
      sectionSpacing: 'normal',
      iconsVisible: true,
    }
  };

  const { sidebar, main, style } = activeLayout;

  const fontStyle = {
    fontFamily: style.fontFamily === 'Serif' ? '"Playfair Display", serif' : 
                style.fontFamily === 'Mono' ? '"Space Grotesk", monospace' : 
                '"Inter", sans-serif'
  };

  const spacingMap = {
    compact: '24px',
    normal: '32px',
    relaxed: '48px'
  };

  const currentSpacing = (spacingMap as any)[style.sectionSpacing] || '32px';

  const renderSection = (sectionId: string, isSidebar: boolean) => {
    const iconSize = isSidebar ? 15 : 18;
    const titleClass = isSidebar 
      ? "text-[14px] font-bold uppercase tracking-[0.1em] mb-4 flex items-center gap-2.5 pb-1 border-b border-slate-200/50" 
      : "text-[19px] font-black border-b-2 pb-2 mb-6 flex items-center gap-3 tracking-tight";
    
    const borderColor = isSidebar ? 'border-slate-200/50' : 'border-slate-100';
    const accentColor = style.primaryColor;

    switch (sectionId) {
      case 'personal':
        return (
          <div key="personal" className="flex flex-col gap-5">
            {!isSidebar && (
              <div className="mb-6">
                <h1 className="text-[44px] font-black leading-[1.1] tracking-tight" style={{ color: style.textColor }}>
                  {personalInfo.firstName} <span style={{ color: accentColor }}>{personalInfo.lastName}</span>
                </h1>
                <p className="text-[17px] font-bold uppercase tracking-[0.25em] mt-2 opacity-90" style={{ color: accentColor }}>
                  {personalInfo.jobTitle}
                </p>
              </div>
            )}
            <div className={`flex flex-col gap-3 ${isSidebar ? 'text-[12.5px]' : 'text-[14px]'}`} style={{ color: isSidebar ? '#475569' : '#475569' }}>
              {personalInfo.email && <div className="flex items-center gap-2.5">{style.iconsVisible && <Mail size={iconSize} style={{ color: accentColor }} />} {personalInfo.email}</div>}
              {personalInfo.phone && <div className="flex items-center gap-2.5">{style.iconsVisible && <Phone size={iconSize} style={{ color: accentColor }} />} {personalInfo.phone}</div>}
              {personalInfo.address && <div className="flex items-center gap-2.5">{style.iconsVisible && <MapPin size={iconSize} style={{ color: accentColor }} />} {personalInfo.address}</div>}
              {personalInfo.linkedin && (
                <div className="flex items-center gap-2.5">
                  {style.iconsVisible && <Linkedin size={iconSize} style={{ color: accentColor }} />} 
                  {personalInfo.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}
                </div>
              )}
            </div>
          </div>
        );

      case 'summary':
        if (!personalInfo.summary) return null;
        return (
          <section key="summary">
            {!isSidebar && <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <User size={iconSize} style={{ color: accentColor }} />} Profile</h2>}
            <p className={`${isSidebar ? 'text-[12.5px]' : 'text-[14.5px]'} leading-relaxed font-medium text-slate-600`}>
              {personalInfo.summary}
            </p>
          </section>
        );

      case 'experience':
        if (experience.length === 0) return null;
        return (
          <section key="experience">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <Briefcase size={iconSize} style={{ color: accentColor }} />} Experience</h2>
            <div className={isSidebar ? "space-y-5" : "space-y-8"}>
              {experience.map((exp, i) => (
                <div key={i}>
                  <div className={`flex flex-col ${!isSidebar ? 'sm:flex-row sm:justify-between items-baseline' : ''} font-bold mb-1`} style={{ color: style.textColor }}>
                    <span className={isSidebar ? "text-[14px]" : "text-[16px]"}>{exp.title}</span>
                    <span className="text-[12px] opacity-50 font-bold whitespace-nowrap">{exp.startDate} — {exp.endDate}</span>
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: accentColor }}>{exp.company}</div>
                  <p className={`${isSidebar ? 'text-[12px]' : 'text-[14px]'} leading-relaxed font-medium text-slate-600 mt-2.5 whitespace-pre-wrap`}>
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'education':
        if (education.length === 0) return null;
        return (
          <section key="education">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <GraduationCap size={iconSize} style={{ color: accentColor }} />} Education</h2>
            <div className="space-y-5">
              {education.map((edu, i) => (
                <div key={i}>
                  <div className="flex justify-between font-bold" style={{ color: style.textColor }}>
                    <span className={isSidebar ? "text-[14px]" : "text-[16px]"}>{edu.degree}</span>
                    {!isSidebar && <span className="text-[12px] opacity-50 font-bold">{edu.startDate} — {edu.endDate}</span>}
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: accentColor }}>{edu.school}</div>
                  {isSidebar && <div className="text-[11px] opacity-40 font-bold mt-1">{edu.startDate} — {edu.endDate}</div>}
                </div>
              ))}
            </div>
          </section>
        );

      case 'skills':
        if (skills.length === 0) return null;
        return (
          <section key="skills">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <Code size={iconSize} style={{ color: accentColor }} />} Skills</h2>
            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 15).map((skill, i) => (
                <span key={i} className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-black uppercase tracking-wider transition-all`} 
                  style={{ 
                    backgroundColor: isSidebar ? 'white' : '#f8fafc',
                    color: style.textColor,
                    borderColor: isSidebar ? '#e2e8f0' : '#f1f5f9',
                    opacity: 0.9
                  }}>
                  {skill}
                </span>
              ))}
            </div>
          </section>
        );

      case 'languages':
        if (languages.length === 0) return null;
        return (
          <section key="languages">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <Globe size={iconSize} style={{ color: accentColor }} />} Languages</h2>
            <div className="space-y-2.5">
              {languages.map((lang, i) => (
                <div key={i} className="flex justify-between items-center text-[12.5px] font-bold">
                  <span style={{ color: style.textColor }}>{lang.name}</span>
                  <span className="opacity-40 text-[10px] uppercase font-black">{lang.level}</span>
                </div>
              ))}
            </div>
          </section>
        );

      case 'projects':
        if (!projects || projects.length === 0) return null;
        return (
          <section key="projects">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <PlusCircle size={iconSize} style={{ color: accentColor }} />} Projects</h2>
            <div className="space-y-6">
              {projects.map((proj, i) => (
                <div key={i}>
                  <div className="flex justify-between font-bold" style={{ color: style.textColor }}>
                    <span className={isSidebar ? "text-[14px]" : "text-[16px]"}>{proj.name}</span>
                    {!isSidebar && <span className="text-[12px] opacity-50 font-bold">{proj.startDate} — {proj.endDate}</span>}
                  </div>
                  {proj.link && (
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-[13px] font-bold hover:underline block mt-1" style={{ color: accentColor }}>
                      {proj.link.replace(/^https?:\/\/(www\.)?/, '')}
                    </a>
                  )}
                  <p className="text-[13.5px] mt-2.5 leading-relaxed text-slate-600 font-medium whitespace-pre-wrap">
                    {proj.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'certifications':
        if (certifications.length === 0) return null;
        return (
          <section key="certifications">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <Trophy size={iconSize} style={{ color: accentColor }} />} Certifications</h2>
            <div className="space-y-4">
              {certifications.map((cert, i) => (
                <div key={i} className="text-[14px]">
                  <div className="font-bold flex justify-between" style={{ color: style.textColor }}>
                    <span>{cert.name}</span>
                    {cert.date && <span className="text-[11px] opacity-40 uppercase">{cert.date}</span>}
                  </div>
                  <div className="text-[13px] font-bold mt-0.5" style={{ color: accentColor }}>{cert.issuer}</div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'hobbies':
        if (hobbies.length === 0) return null;
        return (
          <section key="hobbies">
            <h2 className={titleClass} style={{ color: style.textColor, borderColor }}>{style.iconsVisible && <Heart size={iconSize} style={{ color: accentColor }} />} Interests</h2>
            <div className="flex flex-wrap gap-2">
              {hobbies.map((hobby, i) => (
                <span key={i} className="text-[11.5px] font-bold flex items-center gap-2 px-3 py-1.5 bg-slate-100/40 rounded-lg" style={{ color: style.textColor }}>
                   <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                   {hobby}
                </span>
              ))}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full min-h-full bg-white flex overflow-hidden shadow-sm selection:bg-slate-200" style={fontStyle}>
      
      {/* SIDEBAR */}
      {sidebar.enabled && sidebar.position === 'left' && (
        <div 
          className="shrink-0 p-10 flex flex-col transition-all duration-500" 
          style={{ width: sidebar.width, backgroundColor: sidebar.backgroundColor, borderRight: '1px solid #f1f5f9', gap: '36px' }}
        >
          {sidebar.sections.map((id: string) => renderSection(id, true))}
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 p-14 flex flex-col transition-all duration-500" style={{ gap: currentSpacing }}>
        
        {/* Render Name Header if it was moved to main or sidebar is disabled/right */}
        {(!sidebar.enabled || sidebar.position === 'right' || !sidebar.sections.includes('personal')) && !main.sections.includes('personal') && (
           renderSection('personal', false)
        )}

        {main.sections.map((id: string) => renderSection(id, false))}
      </div>

      {/* RIGHT SIDEBAR */}
      {sidebar.enabled && sidebar.position === 'right' && (
        <div 
          className="shrink-0 p-10 flex flex-col transition-all duration-500 border-l border-slate-100" 
          style={{ width: sidebar.width, backgroundColor: sidebar.backgroundColor, gap: '36px' }}
        >
          {sidebar.sections.map((id: string) => renderSection(id, true))}
        </div>
      )}

    </div>
  );
};

export default TemplateCustomPro;
