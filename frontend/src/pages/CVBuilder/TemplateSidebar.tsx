import React from "react";
import { TemplateProps } from "./types";

const TemplateSidebar: React.FC<TemplateProps> = ({ data }) => {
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
    <div className="w-full min-h-full bg-white font-['Inter'] text-slate-800 flex">
      {/* Sidebar Column */}
      <div className="w-[38%] bg-slate-900 text-white flex flex-col gap-10 p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-[60px] -mr-24 -mt-24" />

        <header className="z-10 flex flex-col gap-4">
          <h1 className="text-4xl font-black font-['Outfit'] leading-tight tracking-tighter">
            {personalInfo.firstName} <br />
            <span className="text-emerald-500">{personalInfo.lastName}</span>
          </h1>
          <p className="text-sm font-black text-slate-400 uppercase tracking-widest bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 inline-block w-fit">
            {personalInfo.jobTitle}
          </p>
        </header>

        <section className="z-10 flex flex-col gap-3">
          <h2 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-2 mb-2">Contact Info</h2>
          <div className="flex flex-col gap-3 text-sm text-slate-300 font-medium">
            {personalInfo.email && <p className="truncate">{personalInfo.email}</p>}
            {personalInfo.phone && <p>{personalInfo.phone}</p>}
            {personalInfo.address && <p className="text-xs leading-relaxed opacity-60">{personalInfo.address}</p>}
          </div>
        </section>

        {skills.length > 0 && (
          <section className="z-10 flex flex-col gap-6">
            <h2 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-2">Technical</h2>
            <div className="flex flex-col gap-4">
              {skills.slice(0, 10).map((skill, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest">
                    <span>{skill}</span>
                    <span className="text-emerald-500 opacity-60">85%</span>
                  </div>
                  <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[85%] rounded-full shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="z-10 flex flex-col gap-5">
            <h2 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-2">Academia</h2>
            <div className="flex flex-col gap-5">
              {education.map((edu, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <h3 className="font-bold text-slate-100 text-xs">{edu.degree}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{edu.school}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col gap-12 p-12 bg-white">
        {personalInfo.summary && (
          <section className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h2 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-3">
              <span className="w-10 h-px bg-emerald-200" />
              Executive Profile
            </h2>
            <p className="text-base text-slate-600 leading-relaxed font-medium italic">
              "{personalInfo.summary}"
            </p>
          </section>
        )}

        {experience.length > 0 && (
          <section className="flex flex-col gap-8">
            <h2 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-3">
              <span className="w-10 h-px bg-emerald-200" />
              Experience Portfolio
            </h2>
            <div className="space-y-10">
              {experience.map((exp, i) => (
                <div key={i} className="relative group pl-8 border-l border-slate-100">
                  <div className="absolute top-0 -left-[4.5px] w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{exp.title}</h3>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{exp.startDate} – {exp.endDate}</span>
                  </div>
                  <div className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em] mb-4">{exp.company}</div>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="flex flex-col gap-6 pt-4">
            <h2 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-3">
              <span className="w-10 h-px bg-emerald-200" />
              Impact Projects
            </h2>
            <div className="grid grid-cols-1 gap-6">
              {projects.map((proj, i) => (
                <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-emerald-200 transition-all">
                  <h3 className="font-black text-slate-900 text-base mb-2">{proj.name}</h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed italic">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default TemplateSidebar;
