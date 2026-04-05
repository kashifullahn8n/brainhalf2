import React from "react";
import { TemplateProps } from "./types";

const TemplateMinimalist: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as TemplateProps['data']['personalInfo'],
    experience = [],
    education = [],
    skills = [],
    certifications = [],
    languages = [],
    projects = [],
    customFields = []
  } = data || {} as TemplateProps['data'];

  return (
    <div className="w-full min-h-full bg-white font-['Inter'] text-slate-800 px-16 py-14 flex flex-col gap-10">
      <header className="flex flex-col gap-4 border-b-2 border-slate-100 pb-8">
        <h1 className="text-5xl font-black tracking-tighter text-slate-900">
          {personalInfo.firstName} <span className="text-emerald-600">{personalInfo.lastName}</span>
        </h1>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-400">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.address && <span>{personalInfo.address}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
        </div>
        <p className="text-xl font-bold text-slate-700 uppercase tracking-widest">
          {personalInfo.jobTitle}
        </p>
      </header>

      {personalInfo.summary && (
        <section>
          <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-3">Professional Summary</h2>
          <p className="text-base leading-relaxed text-slate-500 font-medium">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section>
          <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-6">Experience</h2>
          <div className="space-y-8">
            {experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-lg font-bold text-slate-900">{exp.title}</h3>
                  <span className="text-xs font-black text-slate-300 uppercase tracking-wider">{exp.startDate} -- {exp.endDate}</span>
                </div>
                <div className="text-sm font-black text-emerald-600 uppercase tracking-widest mb-3">{exp.company}</div>
                <p className="text-sm leading-relaxed text-slate-500 font-medium">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {projects && projects.length > 0 && (
        <section>
          <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-6">Projects</h2>
          <div className="space-y-6">
            {projects.map((proj, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-slate-900">{proj.name}</h3>
                  {proj.startDate && <span className="text-xs text-slate-300 font-bold">{proj.startDate} -- {proj.endDate}</span>}
                </div>
                <p className="text-sm leading-relaxed text-slate-500 font-medium">{proj.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-12 pt-4">
        <div className="space-y-8">
          {education.length > 0 && (
            <section>
              <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Education</h2>
              <div className="space-y-5">
                {education.map((edu, i) => (
                  <div key={i}>
                    <h3 className="font-bold text-slate-900 text-sm">{edu.degree}</h3>
                    <div className="text-xs font-bold text-slate-400 mt-0.5">{edu.school}</div>
                    <div className="text-[10px] text-emerald-500 font-black uppercase mt-1 tracking-widest">{edu.startDate} -- {edu.endDate}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {languages.length > 0 && (
            <section>
              <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Languages</h2>
              <div className="flex flex-wrap gap-2">
                {languages.map((lang, i) => (
                  <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[11px] font-bold border border-slate-100">
                    {lang.name}{lang.level ? ` (${lang.level})` : ''}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-8">
          {skills.length > 0 && (
            <section>
              <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Core Skills</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[11px] font-bold border border-slate-100 shadow-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Certifications</h2>
              <div className="space-y-3">
                {certifications.map((cert, i) => (
                  <div key={i}>
                    <span className="font-bold text-slate-800 text-sm">{cert.name}</span>
                    <span className="text-slate-400 text-xs ml-2">-- {cert.issuer}</span>
                    {cert.date && <span className="text-emerald-500 text-[10px] ml-2 font-bold">{cert.date}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {customFields && customFields.length > 0 && (
        <section>
          <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4">Additional</h2>
          <div className="space-y-4">
            {customFields.map((field, i) => (
              <div key={i}>
                {field.title && <h3 className="font-bold text-slate-900 text-sm">{field.title}</h3>}
                {field.subtitle && <div className="text-xs text-slate-400 font-bold">{field.subtitle}</div>}
                {field.description && <p className="text-sm text-slate-500 mt-1">{field.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default TemplateMinimalist;
