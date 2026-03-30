import React from "react";
import { TemplateProps } from "./types";

const TemplateCreative: React.FC<TemplateProps> = ({ data }) => {

  const {
    personalInfo = {} as TemplateProps['data']['personalInfo'],
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
    customFields = []
  } = data || {} as TemplateProps['data'];

  return (
    <div className="w-full min-h-full bg-slate-50 font-['Inter'] text-gray-800 flex flex-col">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-indigo-600 to-emerald-500 text-white px-10 py-8 flex justify-between items-center">

        <div>
          <h1 className="text-[36px] font-bold font-['Space_Grotesk'] tracking-tight">
            {personalInfo.firstName} {personalInfo.lastName}
          </h1>

          <p className="text-[15px] uppercase tracking-widest opacity-90 font-['Space_Grotesk'] mt-1">
            {personalInfo.jobTitle}
          </p>
        </div>

        <div className="text-right text-[14px] space-y-1">

          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.address && <div>{personalInfo.address}</div>}

        </div>

      </div>

      {/* BODY */}
      <div className="flex flex-1">

        {/* LEFT */}
        <div className="w-[65%] px-10 py-7 flex flex-col gap-7">

          {personalInfo.summary && (
            <section>

              <h2 className="text-[20px] font-bold font-['Space_Grotesk'] border-b-2 border-slate-200 pb-2 mb-3">
                Profile
              </h2>

              <p className="text-[14px] text-gray-600 mt-2 leading-relaxed">
                {personalInfo.summary}
              </p>

            </section>
          )}

          {experience.length > 0 && (
            <section>

              <h2 className="text-[20px] font-bold font-['Space_Grotesk'] border-b-2 border-slate-200 pb-2 mb-4">
                Experience
              </h2>

              <div className="space-y-5 mt-2">

                {experience.slice(0,4).map((exp,i)=>(
                  <div key={i} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">

                    <div className="flex justify-between text-[15px] font-semibold">

                      <span>{exp.title}</span>

                      <span className="text-gray-500 text-sm">
                        {exp.startDate} - {exp.endDate}
                      </span>

                    </div>

                    <div className="text-indigo-600 text-[14px] font-bold mt-1">
                      {exp.company}
                    </div>

                    <p className="text-[14px] text-gray-600 mt-2">
                      {exp.description}
                    </p>

                  </div>
                ))}

              </div>

            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className="text-[20px] font-bold font-['Space_Grotesk'] border-b-2 border-slate-200 pb-2 mb-4">
                Projects
              </h2>
              <div className="space-y-4 mt-2">
                {projects.map((proj, i) => (
                  <div key={i} className="bg-indigo-50/50 p-6 rounded-xl border border-indigo-100/50">
                    <div className="flex justify-between text-[15px] font-semibold">
                      <span>{proj.name}</span>
                      <span className="text-gray-500 text-sm italic font-normal">
                        {proj.startDate} - {proj.endDate}
                      </span>
                    </div>
                    {proj.link && (
                      <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-[11px] font-bold uppercase tracking-wider block mt-1 hover:underline">
                        View Project
                      </a>
                    )}
                    <p className="text-[13px] text-gray-600 mt-2 leading-relaxed whitespace-pre-wrap">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>

              <h2 className="text-[20px] font-bold font-['Space_Grotesk'] border-b-2 border-slate-200 pb-2 mb-4">
                Education
              </h2>

              <div className="space-y-3 mt-2">

                {education.map((edu,i)=>(
                  <div key={i}>

                    <div className="flex justify-between text-[15px] font-semibold">
                      <span>{edu.degree}</span>
                      <span className="text-gray-500 text-sm">
                        {edu.startDate} - {edu.endDate}
                      </span>
                    </div>

                    <div className="text-indigo-600 text-[14px] font-bold mt-1">
                      {edu.school}
                    </div>

                  </div>
                ))}

              </div>

            </section>
          )}

        </div>

        {/* SIDEBAR */}
        <div className="w-[35%] bg-slate-900 text-white px-7 py-7 flex flex-col gap-7">

          {skills.length > 0 && (
            <section>

              <h2 className="text-[18px] font-bold font-['Space_Grotesk'] mb-3 uppercase tracking-wide">
                Skills
              </h2>

              <div className="flex flex-wrap gap-2">

                {skills.slice(0,12).map((skill,i)=>(
                  <span key={i} className="bg-slate-800 text-sm px-3 py-1.5 rounded">
                    {skill}
                  </span>
                ))}

              </div>

            </section>
          )}

          {languages.length > 0 && (
            <section>

              <h2 className="text-[18px] font-bold font-['Space_Grotesk'] mb-3 uppercase tracking-wide">
                Languages
              </h2>

              <ul className="text-[14px] space-y-1">
                {languages.map((lang,i)=>(
                  <li key={i}>{lang.name}</li>
                ))}
              </ul>

            </section>
          )}

          {certifications.length > 0 && (
            <section>

              <h2 className="text-[18px] font-bold font-['Space_Grotesk'] mb-3 uppercase tracking-wide">
                Certifications
              </h2>

              <div className="space-y-2 text-[14px]">

                {certifications.map((cert,i)=>(
                  <div key={i}>

                    <div className="font-semibold">{cert.name}</div>
                    <div className="text-gray-400 text-sm">{cert.issuer}</div>

                  </div>
                ))}

              </div>

            </section>
          )}

          {customFields && customFields.length > 0 && (
            <section>
              <div className="space-y-4 text-[14px]">

                {customFields.map((field, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    {field.title && (
                      <div className="font-bold text-emerald-400 text-[15px]">
                        {field.title}
                      </div>
                    )}
                    {field.subtitle && (
                      <div className="text-white font-medium text-xs uppercase tracking-wider">
                        {field.subtitle}
                      </div>
                    )}
                    {(field.startDate || field.endDate) && (
                      <div className="text-gray-400 text-[11px] italic">
                        {field.startDate} {field.endDate ? ` - ${field.endDate}` : ''}
                      </div>
                    )}
                    {field.link && (
                      <a href={field.link} target="_blank" rel="noopener noreferrer" className="text-teal-400 text-[11px] hover:underline truncate">
                        {field.link.replace(/^https?:\/\/(www\.)?/, '')}
                      </a>
                    )}
                    {field.description && (
                      <p className="text-gray-400 text-[12px] leading-relaxed mt-1 whitespace-pre-wrap">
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

    </div>
  );
};

export default TemplateCreative;