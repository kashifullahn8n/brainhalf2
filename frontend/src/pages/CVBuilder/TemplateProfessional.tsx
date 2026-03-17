import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Layout,
  Award,
  BookOpen,
  Briefcase,
  User,
  Code2,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { TemplateProps } from './types';

const TemplateProfessional: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as any,
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
    hobbies = [],
    customFields = []
  } = data || {};

  return (
    <div
      className="w-[210mm] min-h-[297mm] bg-[#FAFAF8] mx-auto overflow-hidden"
      style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
    >
      {/* ── LEFT ACCENT STRIPE ── */}
      <div className="flex min-h-[297mm]">

        {/* ── SIDEBAR ── */}
        <aside
          className="w-[68mm] min-h-full flex flex-col"
          style={{ backgroundColor: '#1A1A2E', color: '#E8E8E0' }}
        >
          {/* Name Block */}
          <div className="px-7 pt-10 pb-8 border-b border-white/10">
            <div
              className="text-[9px] tracking-[0.4em] uppercase mb-3 font-sans"
              style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
            >
              Curriculum Vitae
            </div>
            <h1
              className="text-[26px] leading-[1.1] font-normal mb-1"
              style={{ color: '#F5F0E8', letterSpacing: '-0.01em' }}
            >
              {personalInfo.firstName || 'First'}
            </h1>
            <h1
              className="text-[26px] leading-[1.1] font-bold mb-4"
              style={{ color: '#C9A84C', letterSpacing: '-0.01em' }}
            >
              {personalInfo.lastName || 'Last'}
            </h1>
            {personalInfo.jobTitle && (
              <div
                className="text-[10px] tracking-[0.2em] uppercase leading-relaxed font-sans"
                style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
              >
                {personalInfo.jobTitle}
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="px-7 py-7 border-b border-white/10 space-y-3">
            <div
              className="text-[8px] tracking-[0.4em] uppercase mb-4 font-sans"
              style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
            >
              Contact
            </div>
            {personalInfo.email && (
              <div className="flex items-start gap-3">
                <Mail size={10} className="mt-0.5 shrink-0" style={{ color: '#C9A84C' }} />
                <span
                  className="text-[10px] leading-relaxed break-all font-sans"
                  style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  {personalInfo.email}
                </span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-start gap-3">
                <Phone size={10} className="mt-0.5 shrink-0" style={{ color: '#C9A84C' }} />
                <span
                  className="text-[10px] font-sans"
                  style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  {personalInfo.phone}
                </span>
              </div>
            )}
            {personalInfo.address && (
              <div className="flex items-start gap-3">
                <MapPin size={10} className="mt-0.5 shrink-0" style={{ color: '#C9A84C' }} />
                <span
                  className="text-[10px] leading-relaxed font-sans"
                  style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  {personalInfo.address}
                </span>
              </div>
            )}
            {personalInfo.linkedin && (
              <div className="flex items-start gap-3">
                <Linkedin size={10} className="mt-0.5 shrink-0" style={{ color: '#C9A84C' }} />
                <span
                  className="text-[10px] font-sans"
                  style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  {personalInfo.linkedin}
                </span>
              </div>
            )}
            {personalInfo.github && (
              <div className="flex items-start gap-3">
                <Github size={10} className="mt-0.5 shrink-0" style={{ color: '#C9A84C' }} />
                <span
                  className="text-[10px] font-sans"
                  style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  {personalInfo.github}
                </span>
              </div>
            )}
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="px-7 py-7 border-b border-white/10">
              <div
                className="text-[8px] tracking-[0.4em] uppercase mb-5 font-sans"
                style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
              >
                Expertise
              </div>
              <div className="space-y-2">
                {skills.map((skill, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div
                      className="w-1 h-1 rounded-full shrink-0"
                      style={{ backgroundColor: '#C9A84C' }}
                    />
                    <span
                      className="text-[10.5px] font-sans"
                      style={{ color: '#C8C8B8', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {skill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div className="px-7 py-7 border-b border-white/10">
              <div
                className="text-[8px] tracking-[0.4em] uppercase mb-5 font-sans"
                style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
              >
                Languages
              </div>
              <div className="space-y-3">
                {languages.map((lang, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span
                        className="text-[11px] font-sans"
                        style={{ color: '#E0DDD5', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {lang.name}
                      </span>
                      <span
                        className="text-[9px] font-sans"
                        style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {lang.level}
                      </span>
                    </div>
                    <div className="h-[2px] bg-[#F3F4F4]/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: '#C9A84C',
                          width: lang.level === 'Native' ? '100%'
                            : lang.level === 'Fluent' || lang.level === 'Advanced' ? '85%'
                              : lang.level === 'Intermediate' ? '60%'
                                : '35%'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="px-7 py-7 border-b border-white/10">
              <div
                className="text-[8px] tracking-[0.4em] uppercase mb-5 font-sans"
                style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
              >
                Credentials
              </div>
              <div className="space-y-4">
                {certifications.map((cert, i) => (
                  <div key={i}>
                    <div
                      className="text-[11px] font-semibold leading-snug mb-0.5 font-sans"
                      style={{ color: '#E0DDD5', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {cert.name}
                    </div>
                    <div
                      className="text-[9.5px] font-sans"
                      style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {cert.issuer} {cert.date && `· ${cert.date}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hobbies */}
          {hobbies.length > 0 && (
            <div className="px-7 py-7">
              <div
                className="text-[8px] tracking-[0.4em] uppercase mb-5 font-sans"
                style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
              >
                Interests
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                {hobbies.map((hobby, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-sans"
                    style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                  >
                    {hobby}{i < hobbies.length - 1 && <span style={{ color: '#C9A84C' }}> /</span>}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 px-9 pt-10 pb-10 space-y-8" style={{ backgroundColor: '#FAFAF8' }}>

          {/* Summary */}
          {personalInfo.summary && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="text-[8px] tracking-[0.4em] uppercase font-sans"
                  style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Profile
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#E0D9C8' }} />
              </div>
              <p
                className="text-[12px] leading-[1.9] italic"
                style={{ color: '#4A4A3A', fontFamily: "'Georgia', serif" }}
              >
                {personalInfo.summary}
              </p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="text-[8px] tracking-[0.4em] uppercase font-sans"
                  style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Experience
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#E0D9C8' }} />
              </div>

              <div className="space-y-7">
                {experience.map((exp, i) => (
                  <div key={i} className="relative">
                    {/* Gold left marker */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full"
                      style={{ backgroundColor: i === 0 ? '#C9A84C' : '#E0D9C8' }}
                    />
                    <div className="pl-5">
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <div>
                          <h3
                            className="text-[14px] font-bold leading-tight"
                            style={{ color: '#1A1A2E', fontFamily: "'Georgia', serif" }}
                          >
                            {exp.title}
                          </h3>
                          <div
                            className="text-[11px] mt-0.5 font-sans"
                            style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                          >
                            {exp.company}
                          </div>
                        </div>
                        <div
                          className="text-[9px] shrink-0 font-sans tracking-wide"
                          style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          {exp.startDate} — {exp.endDate || 'Present'}
                        </div>
                      </div>

                      {exp.description && (
                        <div className="mt-2 space-y-1.5">
                          {exp.description
                            .split('\n')
                            .map((b: string) => b.trim())
                            .filter(Boolean)
                            .map((bullet: string, idx: number) => (
                              <div key={idx} className="flex gap-2.5 items-start">
                                <ChevronRight
                                  size={9}
                                  className="mt-1 shrink-0"
                                  style={{ color: '#C9A84C' }}
                                />
                                <p
                                  className="text-[11.5px] leading-relaxed font-sans"
                                  style={{ color: '#4A4A3A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                                >
                                  {bullet.startsWith('-') ? bullet.substring(1).trim() : bullet}
                                </p>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="text-[8px] tracking-[0.4em] uppercase font-sans"
                  style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Education
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#E0D9C8' }} />
              </div>

              <div className="space-y-5">
                {education.map((edu, i) => (
                  <div key={i} className="flex gap-5">
                    <div
                      className="text-[10px] font-sans shrink-0 w-14 pt-0.5 text-right"
                      style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                    >
                      {edu.endDate}
                    </div>
                    <div className="flex-1 border-l pl-5" style={{ borderColor: '#E0D9C8' }}>
                      <h3
                        className="text-[13px] font-bold leading-tight"
                        style={{ color: '#1A1A2E', fontFamily: "'Georgia', serif" }}
                      >
                        {edu.degree}
                      </h3>
                      <p
                        className="text-[11px] mt-0.5 font-sans italic"
                        style={{ color: '#7A7A6A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {edu.school}
                      </p>
                      {edu.description && (
                        <p
                          className="text-[10.5px] mt-1.5 leading-relaxed font-sans"
                          style={{ color: '#6A6A5A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          {edu.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="text-[8px] tracking-[0.4em] uppercase font-sans"
                  style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Selected Work
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#E0D9C8' }} />
              </div>

              <div className="space-y-4">
                {projects.map((proj, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-sm"
                    style={{ backgroundColor: '#F2EFE7', border: '1px solid #E0D9C8' }}
                  >
                    <div className="flex justify-between items-baseline mb-1.5 gap-3">
                      <h3
                        className="text-[13px] font-bold"
                        style={{ color: '#1A1A2E', fontFamily: "'Georgia', serif" }}
                      >
                        {proj.name}
                      </h3>
                      {proj.startDate && (
                        <span
                          className="text-[9px] shrink-0 font-sans"
                          style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          {proj.startDate}
                        </span>
                      )}
                    </div>
                    {proj.description && (
                      <p
                        className="text-[11px] leading-relaxed mb-2 font-sans"
                        style={{ color: '#5A5A4A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {proj.description}
                      </p>
                    )}
                    {proj.link && (
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1"
                        style={{ color: '#C9A84C' }}
                      >
                        <span
                          className="text-[9px] tracking-[0.15em] uppercase font-sans font-bold"
                          style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          View Project
                        </span>
                        <ExternalLink size={8} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Custom Fields */}
          {customFields && customFields.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="text-[8px] tracking-[0.4em] uppercase font-sans"
                  style={{ color: '#9B8E6E', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                >
                  Additional
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: '#E0D9C8' }} />
              </div>
              <div className="space-y-4">
                {customFields.map((field, i) => (
                  <div key={i} className="pl-4 border-l-2" style={{ borderColor: '#C9A84C' }}>
                    {field.title && (
                      <div className="flex justify-between items-baseline mb-1">
                        <h4
                          className="text-[13px] font-bold"
                          style={{ color: '#1A1A2E', fontFamily: "'Georgia', serif" }}
                        >
                          {field.title}
                        </h4>
                        <span
                          className="text-[9px] font-sans"
                          style={{ color: '#9B9B85', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          {field.startDate} {field.endDate ? `— ${field.endDate}` : ''}
                        </span>
                      </div>
                    )}
                    {field.subtitle && (
                      <p
                        className="text-[11px] font-sans font-semibold mb-1"
                        style={{ color: '#C9A84C', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {field.subtitle}
                      </p>
                    )}
                    {field.description && (
                      <p
                        className="text-[11px] leading-relaxed font-sans"
                        style={{ color: '#5A5A4A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                      >
                        {field.description}
                      </p>
                    )}
                    {field.link && (
                      <a
                        href={field.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-1"
                        style={{ color: '#C9A84C' }}
                      >
                        <span
                          className="text-[9px] tracking-[0.15em] uppercase font-sans"
                          style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
                        >
                          Reference
                        </span>
                        <ExternalLink size={8} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Footer */}
          <div
            className="pt-6 mt-auto flex items-center gap-4"
            style={{ borderTop: '1px solid #E0D9C8' }}
          >
            <div className="w-8 h-[2px] rounded-full" style={{ backgroundColor: '#C9A84C' }} />
            <p
              className="text-[8px] tracking-[0.4em] uppercase font-sans"
              style={{ color: '#B0A88A', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}
            >
              References available upon request
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TemplateProfessional;