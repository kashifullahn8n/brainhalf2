import React from "react";
import { TemplateProps } from "./types";

const TemplateHighImpact: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as TemplateProps['data']['personalInfo'],
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    customFields = []
  } = data || {} as TemplateProps['data'];

  return (
    <div className="w-full min-h-full bg-white font-['Inter'] text-slate-800 flex flex-col relative overflow-hidden">
      {/* Visual Accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-slate-900 -mr-32 -mt-32 rotate-45 z-0" />
      <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500 z-10" />

      <header className="px-16 pt-20 pb-12 bg-slate-50 relative z-10 border-b border-slate-200">
        <h1 className="text-6xl font-black tracking-tighter mb-4">
          {personalInfo.firstName} <span className="text-emerald-600 uppercase tracking-widest text-4xl ml-2">{personalInfo.lastName}</span>
        </h1>
        <div className="flex flex-col gap-1">
          <p className="text-2xl font-black text-slate-400 uppercase tracking-[0.1em]">
            {personalInfo.jobTitle}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-slate-500 mt-4">
            {personalInfo.email && <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg shadow-sm">{personalInfo.email}</span>}
            {personalInfo.phone && <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg shadow-sm">{personalInfo.phone}</span>}
            {personalInfo.address && <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg shadow-sm">{personalInfo.address}</span>}
            {personalInfo.linkedin && <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg shadow-sm">{personalInfo.linkedin}</span>}
          </div>
        </div>
      </header>

      <div className="flex-1 px-16 py-12 flex flex-col gap-10">
        {/* Summary */}
        {personalInfo.summary && (
          <section>
            <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-3">
              <span className="w-12 h-1 bg-emerald-500 rounded-full" />
              Professional Summary
            </h2>
            <p className="text-base leading-relaxed text-slate-600 font-medium">
              {personalInfo.summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section>
            <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-12 h-1 bg-emerald-500 rounded-full" />
              Executive Portfolio
            </h2>
            <div className="space-y-10">
              {experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-3">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{exp.title}</h3>
                    <span className="text-xs font-black text-slate-300 uppercase tracking-[0.2em]">{exp.startDate} / {exp.endDate}</span>
                  </div>
                  <div className="inline-block px-4 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest mb-5">
                    {exp.company}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-500 font-medium max-w-[90%]">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <section>
            <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-8 h-1 bg-emerald-500 rounded-full" />
              Key Projects
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {projects.map((proj, i) => (
                <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <h3 className="font-black text-slate-900 text-sm mb-2">{proj.name}</h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-12 gap-10 pt-4">
          <div className="col-span-7 space-y-10">
            {education.length > 0 && (
              <section>
                <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-3">
                  <span className="w-8 h-1 bg-emerald-500 rounded-full" />
                  Education
                </h2>
                <div className="space-y-6">
                  {education.map((edu, i) => (
                    <div key={i} className="flex flex-col gap-1">
                      <h3 className="text-lg font-black text-slate-900">{edu.degree}</h3>
                      <p className="text-sm font-bold text-slate-400">{edu.school}</p>
                      <div className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">{edu.startDate} -- {edu.endDate}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {certifications.length > 0 && (
              <section>
                <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                  <span className="w-8 h-1 bg-emerald-500 rounded-full" />
                  Certifications
                </h2>
                <div className="space-y-3">
                  {certifications.map((cert, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full shrink-0" />
                      <div>
                        <span className="font-bold text-slate-800 text-sm">{cert.name}</span>
                        <span className="text-slate-400 text-xs ml-2">-- {cert.issuer}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="col-span-5 space-y-10">
            {skills.length > 0 && (
              <section>
                <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-3">
                  <span className="w-8 h-1 bg-emerald-500 rounded-full" />
                  Technical
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, i) => (
                    <span key={i} className="px-4 py-2 bg-slate-50 text-slate-900 rounded-2xl text-xs font-black border border-slate-100 uppercase tracking-tighter">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {languages.length > 0 && (
              <section>
                <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                  <span className="w-8 h-1 bg-emerald-500 rounded-full" />
                  Languages
                </h2>
                <div className="flex flex-wrap gap-2">
                  {languages.map((lang, i) => (
                    <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-100">
                      {lang.name}{lang.level ? ` -- ${lang.level}` : ''}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateHighImpact;
