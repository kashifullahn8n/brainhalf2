import React from "react";
import { TemplateProps } from "./types";

/**
 * Two-Page Executive CV Template
 * 
 * Page 1: Header, summary, experience
 * Page 2: Education, skills, projects, certifications, languages
 * 
 * Uses CSS page-break-before to ensure clean two-page PDF output.
 * A4 page height is 297mm; we use min-height to ensure proper pagination.
 */
const TemplateTwoPage: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as TemplateProps["data"]["personalInfo"],
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    hobbies = [],
    customFields = [],
  } = data || ({} as TemplateProps["data"]);

  const fullName = `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`.trim();

  return (
    <div className="w-full bg-white font-['Inter'] text-slate-800">
      {/* ================================================================ */}
      {/* PAGE 1 */}
      {/* ================================================================ */}
      <div className="min-h-[297mm] flex flex-col">
        {/* Header Band */}
        <header className="bg-slate-900 text-white px-14 py-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/8 rounded-full blur-[100px] -mr-40 -mt-40" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-[60px] -ml-20 -mb-20" />

          <div className="relative z-10">
            <h1 className="text-5xl font-black tracking-tight leading-none mb-3">
              {personalInfo.firstName}{" "}
              <span className="text-emerald-400">{personalInfo.lastName}</span>
            </h1>
            <p className="text-lg font-bold text-slate-400 uppercase tracking-[0.15em] mb-6">
              {personalInfo.jobTitle}
            </p>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400 font-medium">
              {personalInfo.email && (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  {personalInfo.email}
                </span>
              )}
              {personalInfo.phone && (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  {personalInfo.phone}
                </span>
              )}
              {personalInfo.address && (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  {personalInfo.address}
                </span>
              )}
              {personalInfo.linkedin && (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  {personalInfo.linkedin}
                </span>
              )}
              {personalInfo.github && (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  {personalInfo.github}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Page 1 Content */}
        <div className="flex-1 px-14 py-10 flex flex-col gap-10">
          {/* Professional Summary */}
          {personalInfo.summary && (
            <section>
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-4 flex items-center gap-3">
                <span className="w-10 h-0.5 bg-emerald-500 rounded-full" />
                Professional Summary
              </h2>
              <p className="text-[15px] leading-[1.8] text-slate-600 font-medium">
                {personalInfo.summary}
              </p>
            </section>
          )}

          {/* Experience - Full Width */}
          {experience.length > 0 && (
            <section className="flex-1">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                <span className="w-10 h-0.5 bg-emerald-500 rounded-full" />
                Professional Experience
              </h2>
              <div className="space-y-8">
                {experience.map((exp, i) => (
                  <div key={i} className="relative pl-6 border-l-2 border-slate-100">
                    <div className="absolute top-1 -left-[7px] w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight leading-tight">
                          {exp.title}
                        </h3>
                        <div className="text-sm font-bold text-emerald-600 uppercase tracking-wider mt-1">
                          {exp.company}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap ml-4 mt-1">
                        {exp.startDate} -- {exp.endDate}
                      </span>
                    </div>
                    <p className="text-sm leading-[1.7] text-slate-500 font-medium mt-3">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Page 1 Footer */}
        <div className="px-14 py-3 text-center">
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            {fullName} -- Page 1 of 2
          </span>
        </div>
      </div>

      {/* ================================================================ */}
      {/* PAGE 2 */}
      {/* ================================================================ */}
      <div
        className="min-h-[297mm] flex flex-col"
        style={{ pageBreakBefore: "always" }}
      >
        {/* Page 2 Header Bar */}
        <div className="bg-slate-900 px-14 py-4 flex justify-between items-center">
          <span className="text-sm font-black text-white tracking-tight">
            {fullName}
          </span>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            {personalInfo.jobTitle}
          </span>
        </div>

        {/* Page 2 Content */}
        <div className="flex-1 px-14 py-10">
          <div className="grid grid-cols-12 gap-10">
            {/* Left Column */}
            <div className="col-span-7 space-y-10">
              {/* Projects */}
              {projects && projects.length > 0 && (
                <section>
                  <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <span className="w-8 h-0.5 bg-emerald-500 rounded-full" />
                    Key Projects
                  </h2>
                  <div className="space-y-6">
                    {projects.map((proj, i) => (
                      <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex justify-between items-baseline mb-2">
                          <h3 className="font-black text-slate-900 text-sm">{proj.name}</h3>
                          {proj.startDate && (
                            <span className="text-[10px] font-bold text-slate-400">
                              {proj.startDate}
                              {proj.endDate ? ` -- ${proj.endDate}` : ""}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">
                          {proj.description}
                        </p>
                        {proj.link && (
                          <p className="text-[10px] text-emerald-600 font-bold mt-2 truncate">{proj.link}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Education */}
              {education.length > 0 && (
                <section>
                  <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <span className="w-8 h-0.5 bg-emerald-500 rounded-full" />
                    Education
                  </h2>
                  <div className="space-y-6">
                    {education.map((edu, i) => (
                      <div key={i} className="relative pl-6 border-l-2 border-slate-100">
                        <div className="absolute top-1 -left-[7px] w-3 h-3 rounded-full bg-slate-300 border-2 border-white" />
                        <h3 className="font-black text-slate-900 text-base">{edu.degree}</h3>
                        <p className="text-sm font-bold text-slate-500 mt-0.5">{edu.school}</p>
                        <div className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mt-1">
                          {edu.startDate} -- {edu.endDate}
                        </div>
                        {edu.description && (
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">{edu.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Custom Fields */}
              {customFields && customFields.length > 0 && (
                <section>
                  <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <span className="w-8 h-0.5 bg-emerald-500 rounded-full" />
                    Additional Information
                  </h2>
                  <div className="space-y-4">
                    {customFields.map((field, i) => (
                      <div key={i}>
                        {field.title && <h3 className="font-bold text-slate-900 text-sm">{field.title}</h3>}
                        {field.subtitle && <div className="text-xs text-slate-400 font-bold">{field.subtitle}</div>}
                        {field.description && <p className="text-xs text-slate-500 mt-1 leading-relaxed">{field.description}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column */}
            <div className="col-span-5 space-y-10">
              {/* Skills */}
              {skills.length > 0 && (
                <section className="bg-slate-900 text-white p-8 rounded-3xl">
                  <h2 className="text-xs font-black text-emerald-400 uppercase tracking-[0.2em] mb-6">
                    Technical Skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-slate-800 text-slate-200 rounded-xl text-[11px] font-bold border border-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Certifications */}
              {certifications.length > 0 && (
                <section className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100">
                  <h2 className="text-xs font-black text-emerald-700 uppercase tracking-[0.2em] mb-5">
                    Certifications
                  </h2>
                  <div className="space-y-4">
                    {certifications.map((cert, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                        <div>
                          <div className="font-bold text-slate-800 text-sm leading-tight">{cert.name}</div>
                          <div className="text-xs text-slate-500 font-medium mt-0.5">{cert.issuer}</div>
                          {cert.date && <div className="text-[10px] text-emerald-600 font-bold mt-0.5">{cert.date}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Languages */}
              {languages.length > 0 && (
                <section className="bg-white p-8 rounded-3xl border border-slate-100">
                  <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-5">
                    Languages
                  </h2>
                  <div className="space-y-3">
                    {languages.map((lang, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="font-bold text-slate-800 text-sm">{lang.name}</span>
                        {lang.level && (
                          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-lg">
                            {lang.level}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Hobbies */}
              {hobbies && hobbies.length > 0 && (
                <section className="bg-white p-8 rounded-3xl border border-slate-100">
                  <h2 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-4">
                    Interests
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {hobbies.map((hobby, i) => (
                      <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[11px] font-bold border border-slate-100">
                        {hobby}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Page 2 Footer */}
        <div className="px-14 py-3 text-center mt-auto">
          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            {fullName} -- Page 2 of 2
          </span>
        </div>
      </div>
    </div>
  );
};

export default TemplateTwoPage;
