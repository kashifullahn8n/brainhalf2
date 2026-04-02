import React from "react";
import { TemplateProps } from "./types";

const TemplateMinimal: React.FC<TemplateProps> = ({ data }) => {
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
    <div className="w-full min-h-full bg-white font-serif text-gray-900 px-16 py-12 flex flex-col gap-8">
      {/* Header */}
      <header className="text-center border-b-2 border-gray-900 pb-6">
        <h1 className="text-4xl font-bold tracking-tight uppercase mb-2">
          {personalInfo.firstName} {personalInfo.lastName}
        </h1>
        <div className="text-sm text-gray-600 flex justify-center gap-4 flex-wrap">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.address && <span>{personalInfo.address}</span>}
          {personalInfo.linkedin && <span>LinkedIn</span>}
        </div>
        <p className="text-lg font-medium text-gray-700 mt-3 uppercase tracking-widest">
          {personalInfo.jobTitle}
        </p>
      </header>

      {/* Summary */}
      {personalInfo.summary && (
        <section>
          <p className="text-sm leading-relaxed italic text-gray-700">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section>
          <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">
            Professional Experience
          </h2>
          <div className="space-y-6">
            {experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-base">{exp.title}</h3>
                  <span className="text-xs text-gray-500 italic">
                    {exp.startDate} – {exp.endDate}
                  </span>
                </div>
                <div className="text-sm font-semibold text-gray-700 mb-2 italic">
                  {exp.company}
                </div>
                <p className="text-sm leading-relaxed text-gray-600">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-12">
        <div className="space-y-8">
          {/* Education */}
          {education.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">
                Education
              </h2>
              <div className="space-y-4">
                {education.map((edu, i) => (
                  <div key={i}>
                    <h3 className="font-bold text-sm">{edu.degree}</h3>
                    <div className="text-xs text-gray-600">{edu.school}</div>
                    <div className="text-[10px] text-gray-400 italic">
                      {edu.startDate} – {edu.endDate}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">
                Languages
              </h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm italic text-gray-700">
                {languages.map((lang, i) => (
                  <span key={i}>{lang.name}</span>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-8">
          {/* Skills */}
          {skills.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">
                Expertise
              </h2>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                {skills.slice(0, 10).map((skill, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                    {skill}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">
                Certifications
              </h2>
              <div className="space-y-2 text-sm text-gray-700">
                {certifications.map((cert, i) => (
                  <div key={i}>
                    <span className="font-semibold">{cert.name}</span>
                    <span className="text-gray-400 ml-2">— {cert.issuer}</span>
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

export default TemplateMinimal;
