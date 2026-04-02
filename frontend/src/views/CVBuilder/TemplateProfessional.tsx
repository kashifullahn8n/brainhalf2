import React from 'react';
import {
  Mail, Phone, MapPin, Linkedin, Github, ExternalLink, ChevronRight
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
    <div className="w-full min-h-full bg-white mx-auto overflow-hidden text-slate-800 font-['Inter']">
      <div className="flex min-h-full">

        {/* ── SIDEBAR ── */}
        <aside className="w-[68mm] min-h-full flex flex-col bg-slate-900 text-slate-300">
          
          {/* Name Block */}
          <div className="px-7 pt-12 pb-8 border-b border-white/10">
            <div className="text-[9px] tracking-[0.3em] font-bold uppercase mb-4 text-amber-600/80">
              Curriculum Vitae
            </div>
            <h1 className="text-[28px] leading-[1.1] font-['Merriweather'] text-white">
              {personalInfo.firstName || 'First'}
            </h1>
            <h1 className="text-[28px] leading-[1.1] font-bold font-['Merriweather'] mb-4 text-amber-500">
              {personalInfo.lastName || 'Last'}
            </h1>
            {personalInfo.jobTitle && (
              <div className="text-[10px] tracking-[0.2em] font-bold uppercase text-slate-400">
                {personalInfo.jobTitle}
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="px-7 py-7 border-b border-white/10 space-y-4">
            <div className="text-[8px] tracking-[0.3em] font-bold uppercase mb-2 text-amber-600/80">
              Contact
            </div>
            {personalInfo.email && (
              <div className="flex items-start gap-3">
                <Mail size={12} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-[11px] font-medium break-all text-slate-300">
                  {personalInfo.email}
                </span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-start gap-3">
                <Phone size={12} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-[11px] font-medium text-slate-300">
                  {personalInfo.phone}
                </span>
              </div>
            )}
            {personalInfo.address && (
              <div className="flex items-start gap-3">
                <MapPin size={12} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-[11px] font-medium leading-relaxed text-slate-300">
                  {personalInfo.address}
                </span>
              </div>
            )}
            {personalInfo.linkedin && (
              <div className="flex items-start gap-3">
                <Linkedin size={12} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-[11px] font-medium text-slate-300">
                  {personalInfo.linkedin}
                </span>
              </div>
            )}
            {personalInfo.github && (
              <div className="flex items-start gap-3">
                <Github size={12} className="mt-0.5 shrink-0 text-amber-500" />
                <span className="text-[11px] font-medium text-slate-300">
                  {personalInfo.github}
                </span>
              </div>
            )}
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="px-7 py-7 border-b border-white/10">
              <div className="text-[8px] tracking-[0.3em] font-bold uppercase mb-4 text-amber-600/80">
                Expertise
              </div>
              <div className="space-y-2.5">
                {skills.map((skill: string, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-amber-500" />
                    <span className="text-[11px] font-semibold tracking-wide text-slate-200">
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
              <div className="text-[8px] tracking-[0.3em] font-bold uppercase mb-4 text-amber-600/80">
                Languages
              </div>
              <div className="space-y-4">
                {languages.map((lang: any, i: number) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="text-[11px] font-semibold text-slate-200">
                        {lang.name}
                      </span>
                      <span className="text-[9px] font-medium text-slate-400">
                        {lang.level}
                      </span>
                    </div>
                    <div className="h-[3px] bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{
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
              <div className="text-[8px] tracking-[0.3em] font-bold uppercase mb-4 text-amber-600/80">
                Credentials
              </div>
              <div className="space-y-5">
                {certifications.map((cert: any, i: number) => (
                  <div key={i}>
                    <div className="text-[11px] font-bold leading-snug mb-1 text-slate-200">
                      {cert.name}
                    </div>
                    <div className="text-[9.5px] font-medium text-slate-400">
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
              <div className="text-[8px] tracking-[0.3em] font-bold uppercase mb-4 text-amber-600/80">
                Interests
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-2">
                {hobbies.map((hobby: string, i: number) => (
                  <span key={i} className="text-[11px] font-medium text-slate-300">
                    {hobby}{i < hobbies.length - 1 && <span className="text-amber-500"> /</span>}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 px-10 pt-12 pb-10 space-y-10 bg-white">

          {/* Summary */}
          {personalInfo.summary && (
            <section>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
                  Profile
                </span>
                <div className="flex-1 h-[1px] bg-slate-100" />
              </div>
              <p className="text-[13px] leading-[1.9] text-slate-600 font-['Merriweather']">
                {personalInfo.summary}
              </p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
                  Experience
                </span>
                <div className="flex-1 h-[1px] bg-slate-100" />
              </div>

              <div className="space-y-8">
                {experience.map((exp: any, i: number) => (
                  <div key={i} className="relative">
                    {/* Amber left marker */}
                    <div className={`absolute left-0 top-0 bottom-0 w-[4px] rounded-full ${i === 0 ? 'bg-amber-500' : 'bg-slate-200'}`} />
                    <div className="pl-6">
                      <div className="flex justify-between items-start mb-1.5 gap-2">
                        <div>
                          <h3 className="text-[16px] font-bold leading-tight font-['Merriweather'] text-slate-900">
                            {exp.title}
                          </h3>
                          <div className="text-[12px] mt-1 font-bold tracking-wide text-amber-600">
                            {exp.company}
                          </div>
                        </div>
                        <div className="text-[10px] shrink-0 font-bold tracking-wider text-slate-400 uppercase">
                          {exp.startDate} — {exp.endDate || 'Present'}
                        </div>
                      </div>

                      {exp.description && (
                        <div className="mt-3 space-y-2">
                          {exp.description
                            .split('\n')
                            .map((b: string) => b.trim())
                            .filter(Boolean)
                            .map((bullet: string, idx: number) => (
                              <div key={idx} className="flex gap-3 items-start">
                                <ChevronRight size={10} className="mt-1 shrink-0 text-amber-500" />
                                <p className="text-[13px] leading-relaxed text-slate-600 font-medium">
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
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
                  Education
                </span>
                <div className="flex-1 h-[1px] bg-slate-100" />
              </div>

              <div className="space-y-6">
                {education.map((edu: any, i: number) => (
                  <div key={i} className="flex gap-6">
                    <div className="text-[11px] font-bold uppercase tracking-wider shrink-0 w-16 pt-0.5 text-right text-amber-600">
                      {edu.endDate}
                    </div>
                    <div className="flex-1 border-l-2 border-slate-100 pl-6">
                      <h3 className="text-[15px] font-bold leading-tight font-['Merriweather'] text-slate-900">
                        {edu.degree}
                      </h3>
                      <p className="text-[12px] mt-1 font-semibold text-slate-500">
                        {edu.school}
                      </p>
                      {edu.description && (
                        <p className="text-[12px] mt-2 leading-relaxed text-slate-600 font-medium">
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
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
                  Selected Work
                </span>
                <div className="flex-1 h-[1px] bg-slate-100" />
              </div>

              <div className="space-y-5">
                {projects.map((proj: any, i: number) => (
                  <div key={i} className="p-5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex justify-between items-baseline mb-2 gap-3">
                      <h3 className="text-[15px] font-bold font-['Merriweather'] text-slate-900">
                        {proj.name}
                      </h3>
                      {proj.startDate && (
                        <span className="text-[10px] shrink-0 font-bold uppercase tracking-wider text-slate-400">
                          {proj.startDate}
                        </span>
                      )}
                    </div>
                    {proj.description && (
                      <p className="text-[13px] leading-relaxed mb-3 text-slate-600 font-medium whitespace-pre-wrap">
                        {proj.description}
                      </p>
                    )}
                    {proj.link && (
                      <a href={proj.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-amber-600 hover:text-amber-700 transition-colors">
                        <span className="text-[10px] tracking-[0.1em] font-bold uppercase">
                          View Project
                        </span>
                        <ExternalLink size={10} />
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
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
                  Additional
                </span>
                <div className="flex-1 h-[1px] bg-slate-100" />
              </div>
              <div className="space-y-5">
                {customFields.map((field: any, i: number) => (
                  <div key={i} className="pl-5 border-l-[3px] border-amber-500">
                    {field.title && (
                      <div className="flex justify-between items-baseline mb-1">
                        <h4 className="text-[15px] font-bold font-['Merriweather'] text-slate-900">
                          {field.title}
                        </h4>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {field.startDate} {field.endDate ? `— ${field.endDate}` : ''}
                        </span>
                      </div>
                    )}
                    {field.subtitle && (
                      <p className="text-[12px] font-bold mb-2 text-amber-600">
                        {field.subtitle}
                      </p>
                    )}
                    {field.description && (
                      <p className="text-[13px] leading-relaxed text-slate-600 font-medium whitespace-pre-wrap">
                        {field.description}
                      </p>
                    )}
                    {field.link && (
                      <a href={field.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-2 text-amber-600 hover:text-amber-700">
                        <span className="text-[10px] tracking-[0.1em] font-bold uppercase">
                          Reference
                        </span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Footer */}
          <div className="pt-8 mt-auto flex items-center gap-4 border-t border-slate-100">
            <div className="w-10 h-[3px] rounded-full bg-amber-500" />
            <p className="text-[9px] tracking-[0.3em] font-bold uppercase text-slate-400">
              References available upon request
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TemplateProfessional;