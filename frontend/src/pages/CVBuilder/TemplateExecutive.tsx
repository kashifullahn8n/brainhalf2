import React from "react";
import { TemplateProps } from "./types";

const TemplateExecutive: React.FC<TemplateProps> = ({ data }) => {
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
    <div className="w-full min-h-full bg-gray-50 font-sans text-gray-900 flex flex-col gap-10 p-12">
      {/* Header Panel */}
      <header className="bg-slate-900 text-white p-10 rounded-3xl shadow-2xl flex justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
        <div className="z-10 flex flex-col gap-2">
          <h1 className="text-5xl font-extrabold tracking-tighter">
            {personalInfo.firstName} {personalInfo.lastName}
          </h1>
          <p className="text-xl font-bold text-emerald-400 uppercase tracking-widest">
            {personalInfo.jobTitle}
          </p>
          <div className="flex gap-4 mt-2 text-sm text-slate-400 font-medium">
            {personalInfo.email && <span>{personalInfo.email}</span>}
            {personalInfo.phone && <span>{personalInfo.phone}</span>}
            {personalInfo.address && <span>{personalInfo.address}</span>}
          </div>
        </div>
        <div className="z-10 flex flex-col gap-2 text-right">
          <div className="w-20 h-2 bg-emerald-500 rounded-full self-end" />
          <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Global Executive</p>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-10">
        {/* Main Column */}
        <div className="col-span-8 flex flex-col gap-10">
          {/* Summary */}
          {personalInfo.summary && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                <span className="w-8 h-px bg-emerald-200" />
                Executive Summary
              </h2>
              <p className="text-base text-slate-600 leading-relaxed font-medium">
                {personalInfo.summary}
              </p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-8 flex items-center gap-3">
                <span className="w-8 h-px bg-emerald-200" />
                Professional Milestones
              </h2>
              <div className="space-y-10">
                {experience.map((exp, i) => (
                  <div key={i} className="relative pl-6 border-l-2 border-slate-100">
                    <div className="absolute top-0 -left-[9px] w-4 h-4 rounded-full bg-emerald-500 border-4 border-white shadow-sm" />
                    <div className="flex justify-between items-baseline mb-2">
                      <h3 className="text-lg font-black text-slate-900">{exp.title}</h3>
                      <span className="text-xs font-bold text-slate-400">{exp.startDate} — {exp.endDate}</span>
                    </div>
                    <div className="text-sm font-bold text-emerald-600 uppercase tracking-widest mb-3">
                      {exp.company}
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6 flex items-center gap-3">
                <span className="w-8 h-px bg-emerald-200" />
                Key Projects
              </h2>
              <div className="grid grid-cols-1 gap-6">
                {projects.map((proj, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-slate-800">{proj.name}</h3>
                      <span className="text-[10px] font-black text-slate-400">{proj.startDate}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="col-span-4 flex flex-col gap-8">
          {/* Skills */}
          {skills.length > 0 && (
            <section className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl">
              <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-6">Expertise</h2>
              <div className="flex flex-col gap-4">
                {skills.slice(0, 10).map((skill, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest">
                      <span>{skill}</span>
                      <span className="text-emerald-500">Master</span>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-[90%] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-6">Education</h2>
              <div className="space-y-6">
                {education.map((edu, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <h3 className="font-bold text-slate-800 text-sm">{edu.degree}</h3>
                    <p className="text-xs text-slate-500 font-medium">{edu.school}</p>
                    <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">{edu.endDate}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4">Languages</h2>
              <div className="flex flex-wrap gap-2">
                {languages.map((lang, i) => (
                  <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-[11px] font-bold border border-slate-100 shadow-sm">
                    {lang.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <h2 className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-4">Awards</h2>
              <div className="space-y-3">
                {certifications.map((cert, i) => (
                  <div key={i} className="text-[11px] font-bold text-slate-700">
                    {cert.name}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateExecutive;
