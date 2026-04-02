import React from "react";
import { TemplateProps } from "./types";

const TemplateModern: React.FC<TemplateProps> = ({ data }) => {

  const {
    personalInfo = {} as TemplateProps['data']['personalInfo'],
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
    hobbies = [],
    customFields = []
  } = data || {} as TemplateProps['data'];

  return (
    <div className="w-full min-h-full bg-white font-['Inter'] text-slate-800 flex">

      {/* LEFT SIDEBAR */}
      <div className="w-[34%] bg-slate-950 text-white px-8 py-10 flex flex-col gap-8">

        <div>
          <h1 className="text-[36px] font-black font-['Outfit'] leading-tight tracking-tight">
            {personalInfo.firstName} {personalInfo.lastName}
          </h1>

          <p className="text-[14px] font-semibold text-emerald-400 uppercase tracking-widest mt-2">
            {personalInfo.jobTitle}
          </p>
        </div>

        <div className="space-y-2.5 text-[14px] text-slate-300">
          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.address && <div>{personalInfo.address}</div>}
        </div>

        {skills.length > 0 && (
          <div>
            <h2 className="text-[18px] font-bold font-['Outfit'] mb-3 tracking-wide">Skills</h2>

            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 12).map((skill, i) => (
                <span key={i} className="bg-slate-800 text-slate-200 text-[13px] font-medium px-3 py-1.5 rounded-md border border-slate-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {languages.length > 0 && (
          <div>
            <h2 className="text-[18px] font-bold font-['Outfit'] mb-3 tracking-wide">Languages</h2>

            <ul className="text-[14px] text-slate-300 space-y-1.5">
              {languages.map((lang, i) => (
                <li key={i} className="flex justify-between items-center">
                  <span>{lang.name}</span>
                  {lang.level && <span className="text-xs text-slate-500 font-medium">{lang.level}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {hobbies && hobbies.length > 0 && (
          <div>
            <h2 className="text-[18px] font-bold font-['Outfit'] mb-3 tracking-wide">Hobbies</h2>

            <div className="flex flex-wrap gap-2">
              {hobbies.map((hobby, i) => (
                <span key={i} className="text-[13px] text-slate-300 font-medium flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  {hobby}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MAIN CONTENT */}
      <div className="w-[66%] px-12 py-10 flex flex-col gap-8">

        {personalInfo.summary && (
          <section>
            <h2 className="text-[20px] font-black font-['Outfit'] text-slate-900 border-b-2 border-slate-100 pb-2 mb-4 tracking-tight">
              Profile
            </h2>
            <p className="text-[14.5px] text-slate-600 leading-relaxed font-medium">
              {personalInfo.summary}
            </p>
          </section>
        )}

        {experience.length > 0 && (
          <section>
            <h2 className="text-[20px] font-black font-['Outfit'] text-slate-900 border-b-2 border-slate-100 pb-2 mb-5 tracking-tight">
              Experience
            </h2>
            <div className="space-y-6">
              {experience.slice(0, 4).map((exp, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[16px] font-bold text-slate-900">
                    <span>{exp.title}</span>
                    <span className="text-slate-500 text-[13px] font-semibold">
                      {exp.startDate} - {exp.endDate}
                    </span>
                  </div>
                  <div className="text-emerald-600 text-[14px] font-bold mt-0.5">
                    {exp.company}
                  </div>
                  <p className="text-[14px] text-slate-600 mt-2 leading-relaxed font-medium">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <h2 className="text-[20px] font-black font-['Outfit'] text-slate-900 border-b-2 border-slate-100 pb-2 mb-5 tracking-tight">
              Projects
            </h2>
            <div className="space-y-5">
              {projects.map((proj, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[16px] font-bold text-slate-900">
                    <span>{proj.name}</span>
                    <span className="text-slate-500 text-[13px] font-semibold">
                      {proj.startDate} - {proj.endDate}
                    </span>
                  </div>
                  {proj.link && (
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-emerald-600 text-[13px] font-bold mt-0.5 inline-block hover:underline">
                      {proj.link.replace(/^https?:\/\/(www\.)?/, '')}
                    </a>
                  )}
                  <p className="text-[14px] text-slate-600 mt-2 leading-relaxed whitespace-pre-wrap font-medium">
                    {proj.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h2 className="text-[20px] font-black font-['Outfit'] text-slate-900 border-b-2 border-slate-100 pb-2 mb-5 tracking-tight">
              Education
            </h2>
            <div className="space-y-4">
              {education.map((edu, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[16px] font-bold text-slate-900">
                    <span>{edu.degree}</span>
                    <span className="text-slate-500 text-[13px] font-semibold">
                      {edu.startDate} - {edu.endDate}
                    </span>
                  </div>
                  <div className="text-emerald-600 text-[14px] font-bold mt-0.5">
                    {edu.school}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <h2 className="text-[20px] font-black font-['Outfit'] text-slate-900 border-b-2 border-slate-100 pb-2 mb-5 tracking-tight">
              Certifications
            </h2>
            <div className="space-y-3">
              {certifications.map((cert, i) => (
                <div key={i} className="text-[14.5px]">
                  <div className="font-bold text-slate-900">{cert.name}</div>
                  <div className="text-emerald-600 font-medium text-sm mt-0.5">{cert.issuer}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {customFields && customFields.length > 0 && (
          <section>
            <div className="space-y-6">
              {customFields.map((field, i) => (
                <div key={i}>
                  {field.title && (
                    <div className="flex justify-between text-[16px] font-bold text-slate-900 mb-0.5">
                      <span>{field.title}</span>
                      {(field.startDate || field.endDate) && (
                        <span className="text-slate-500 text-[13px] font-semibold">
                          {field.startDate} {field.endDate ? ` - ${field.endDate}` : ''}
                        </span>
                      )}
                    </div>
                  )}
                  {field.subtitle && (
                    <div className="text-emerald-600 text-[14px] font-bold mt-0.5">
                      {field.subtitle}
                    </div>
                  )}
                  {field.link && (
                    <a href={field.link} target="_blank" rel="noopener noreferrer" className="text-emerald-500 text-[13px] font-bold hover:underline block mt-0.5">
                      {field.link.replace(/^https?:\/\/(www\.)?/, '')}
                    </a>
                  )}
                  {field.location && (
                    <div className="text-slate-500 text-[13px] italic mt-1 font-medium">
                      {field.location}
                    </div>
                  )}
                  {field.description && (
                    <p className="text-[14px] text-slate-600 mt-2 leading-relaxed whitespace-pre-wrap font-medium">
                      {field.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default TemplateModern;