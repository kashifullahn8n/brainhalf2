import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Github } from 'lucide-react';
import { TemplateProps } from './types';

/* ─────────────────────────────────────────────
   TEMPLATE: ELEGANT
   Aesthetic: Swiss / Bauhaus Editorial
   ─────────────────────────────────────────────
   • Single-column, full-width layout
   • Stark typographic hierarchy
   • Warm off-white background
   • Terracotta / burnt sienna accent
   • Bold horizontal rules as section dividers
   • Didot-style serif for name, clean sans for body
   • Page: 210mm × 279mm (A4/Letter)
   • Text margins: 1 inch (25.4mm) all sides
───────────────────────────────────────────── */

const E = {
  bg: '#F7F4EF',        /* warm off-white        */
  ink: '#1A1612',        /* near-black warm       */
  accent: '#B85C38',        /* terracotta            */
  accentDim: '#D4896A',        /* lighter terracotta    */
  muted: '#7A736A',        /* warm grey             */
  rule: '#D8D0C4',        /* warm light divider    */
  tag: '#EDE8E0',        /* skill tag bg          */
  serif: "'Georgia', 'Palatino Linotype', serif",
  sans: "'Trebuchet MS', 'Gill Sans', sans-serif",
} as const;

/* ── Reusable section heading ── */
const Heading: React.FC<{ children: React.ReactNode; accent?: boolean }> = ({
  children, accent = false,
}) => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  }}>
    {/* left accent bar */}
    <div style={{
      width: accent ? 20 : 12,
      height: 2,
      backgroundColor: accent ? E.accent : E.rule,
      flexShrink: 0,
    }} />
    <span style={{
      fontFamily: E.sans,
      fontSize: 9.5,
      fontWeight: 700,
      letterSpacing: '0.42em',
      textTransform: 'uppercase' as const,
      color: accent ? E.accent : E.muted,
    }}>
      {children}
    </span>
    <div style={{ flex: 1, height: 1, backgroundColor: E.rule }} />
  </div>
);

const TemplateElegant: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo = {} as any,
    experience = [],
    projects = [],
    education = [],
    skills = [],
    certifications = [],
    languages = [],
    customFields = [],
  } = data || {};

  return (
    /* ── Page shell ── */
    <div style={{
      width: '210mm',
      height: '279mm',
      overflow: 'hidden',
      backgroundColor: E.bg,
      boxSizing: 'border-box' as const,
      /* 1-inch text margins on all sides */
      paddingTop: '25.4mm',
      paddingBottom: '25.4mm',
      paddingLeft: '25.4mm',
      paddingRight: '25.4mm',
      display: 'flex',
      flexDirection: 'column' as const,
      gap: 0,
      fontFamily: E.sans,
    }}>

      {/* ══════════════════════════════════════
          HEADER
      ══════════════════════════════════════ */}
      <header style={{ marginBottom: 20 }}>

        {/* Top rule — terracotta accent */}
        <div style={{
          height: 3,
          backgroundColor: E.accent,
          marginBottom: 18,
          width: '100%',
        }} />

        {/* Name */}
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 6,
        }}>
          <h1 style={{
            fontFamily: E.serif,
            fontSize: 42,
            fontWeight: 400,
            lineHeight: 1,
            color: E.ink,
            letterSpacing: '-0.01em',
            margin: 0,
          }}>
            {personalInfo.firstName || 'First'}{' '}
            <span style={{ fontWeight: 700, fontStyle: 'italic' }}>
              {personalInfo.lastName || 'Last'}
            </span>
          </h1>

          {/* Job title — right-aligned */}
          {personalInfo.jobTitle && (
            <div style={{
              fontFamily: E.sans,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase' as const,
              color: E.accent,
              textAlign: 'right' as const,
              flexShrink: 0,
              lineHeight: 1.4,
              maxWidth: '45%',
            }}>
              {personalInfo.jobTitle}
            </div>
          )}
        </div>

        {/* Contact row */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap' as const,
          gap: '5px 20px',
          marginTop: 10,
          paddingTop: 10,
          borderTop: `1px solid ${E.rule}`,
        }}>
          {[
            { icon: <Mail size={11} />, val: personalInfo.email },
            { icon: <Phone size={11} />, val: personalInfo.phone },
            { icon: <MapPin size={11} />, val: personalInfo.address },
            { icon: <Linkedin size={11} />, val: personalInfo.linkedin },
            { icon: <Github size={11} />, val: personalInfo.github },
          ].filter(r => r.val).map((row, i) => (
            <span key={i} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontFamily: E.sans,
              fontSize: 11,
              color: E.muted,
              lineHeight: 1,
            }}>
              <span style={{ color: E.accentDim, flexShrink: 0 }}>{row.icon}</span>
              {row.val}
            </span>
          ))}
        </div>

        {/* Bottom rule */}
        <div style={{
          height: 1,
          backgroundColor: E.rule,
          marginTop: 12,
        }} />
      </header>

      {/* ══════════════════════════════════════
          BODY — flex column, remaining space
      ══════════════════════════════════════ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column' as const,
        gap: 16,
        overflow: 'hidden',
      }}>

        {/* ── Summary ── */}
        {personalInfo.summary && (
          <section>
            <Heading accent>Profile</Heading>
            <p style={{
              fontFamily: E.serif,
              fontSize: 12.5,
              lineHeight: 1.8,
              color: E.ink,
              margin: 0,
              fontStyle: 'italic',
              paddingLeft: 32,
              borderLeft: `2px solid ${E.accent}`,
            }}>
              {personalInfo.summary}
            </p>
          </section>
        )}

        {/* ── Two-column split: Experience (left 60%) + sidebar (right 38%) ── */}
        <div style={{
          flex: 1,
          display: 'flex',
          gap: 28,
          overflow: 'hidden',
          minHeight: 0,
        }}>

          {/* LEFT — Experience + Projects */}
          <div style={{
            flex: '0 0 58%',
            display: 'flex',
            flexDirection: 'column' as const,
            gap: 16,
            overflow: 'hidden',
          }}>

            {/* Experience */}
            {experience.length > 0 && (
              <section>
                <Heading>Experience</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 13 }}>
                  {experience.map((exp, i) => (
                    <div key={i}>
                      {/* Role + dates */}
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: 8,
                        marginBottom: 2,
                      }}>
                        <span style={{
                          fontFamily: E.serif,
                          fontSize: 14.5,
                          fontWeight: 700,
                          color: E.ink,
                          lineHeight: 1.2,
                        }}>
                          {exp.title}
                        </span>
                        <span style={{
                          fontFamily: E.sans,
                          fontSize: 10,
                          color: E.muted,
                          whiteSpace: 'nowrap' as const,
                          flexShrink: 0,
                          letterSpacing: '0.05em',
                        }}>
                          {exp.startDate}{exp.endDate ? ` — ${exp.endDate}` : ' — Present'}
                        </span>
                      </div>

                      {/* Company */}
                      <div style={{
                        fontFamily: E.sans,
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase' as const,
                        color: E.accent,
                        marginBottom: 6,
                      }}>
                        {exp.company}
                      </div>

                      {/* Bullets */}
                      {exp.description && (
                        <div style={{ paddingLeft: 0 }}>
                          {exp.description
                            .split('\n')
                            .map((b: string) => b.trim())
                            .filter(Boolean)
                            .map((bullet: string, idx: number) => (
                              <div key={idx} style={{
                                display: 'flex',
                                gap: 8,
                                alignItems: 'flex-start',
                                marginBottom: 3,
                              }}>
                                <span style={{
                                  color: E.accent,
                                  fontFamily: E.serif,
                                  fontSize: 13,
                                  lineHeight: 1.4,
                                  flexShrink: 0,
                                  marginTop: 0,
                                }}>
                                  —
                                </span>
                                <span style={{
                                  fontFamily: E.sans,
                                  fontSize: 11,
                                  color: '#3A3530',
                                  lineHeight: 1.55,
                                }}>
                                  {bullet.startsWith('-') ? bullet.substring(1).trim() : bullet}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}

                      {/* Divider between jobs */}
                      {i < experience.length - 1 && (
                        <div style={{
                          height: 1,
                          backgroundColor: E.rule,
                          marginTop: 10,
                        }} />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <section>
                <Heading>Projects</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 10 }}>
                  {projects.map((proj, i) => (
                    <div key={i} style={{
                      padding: '8px 10px 8px 12px',
                      borderLeft: `2px solid ${E.rule}`,
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        marginBottom: 3,
                      }}>
                        <span style={{
                          fontFamily: E.serif,
                          fontSize: 13.5,
                          fontWeight: 700,
                          color: E.ink,
                        }}>
                          {proj.name}
                        </span>
                        {proj.startDate && (
                          <span style={{
                            fontFamily: E.sans,
                            fontSize: 10,
                            color: E.muted,
                            flexShrink: 0,
                          }}>
                            {proj.startDate}
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p style={{
                          fontFamily: E.sans,
                          fontSize: 11,
                          color: '#3A3530',
                          lineHeight: 1.55,
                          margin: 0,
                        }}>
                          {proj.description}
                        </p>
                      )}
                      {proj.link && (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontFamily: E.sans,
                            fontSize: 9.5,
                            color: E.accent,
                            textDecoration: 'none',
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase' as const,
                            fontWeight: 700,
                            marginTop: 3,
                            display: 'block',
                          }}
                        >
                          View →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR — Education, Skills, Languages, Certs */}
          <div style={{
            flex: '0 0 38%',
            display: 'flex',
            flexDirection: 'column' as const,
            gap: 16,
            paddingLeft: 20,
            borderLeft: `1px solid ${E.rule}`,
            overflow: 'hidden',
          }}>

            {/* Education */}
            {education.length > 0 && (
              <section>
                <Heading>Education</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 10 }}>
                  {education.map((edu, i) => (
                    <div key={i}>
                      <div style={{
                        fontFamily: E.serif,
                        fontSize: 13,
                        fontWeight: 700,
                        color: E.ink,
                        lineHeight: 1.25,
                        marginBottom: 2,
                      }}>
                        {edu.degree}
                      </div>
                      <div style={{
                        fontFamily: E.sans,
                        fontSize: 11,
                        color: E.muted,
                        marginBottom: 1,
                        fontStyle: 'italic',
                      }}>
                        {edu.school}
                      </div>
                      <div style={{
                        fontFamily: E.sans,
                        fontSize: 10,
                        color: E.accentDim,
                        letterSpacing: '0.08em',
                      }}>
                        {edu.startDate}{edu.endDate ? ` — ${edu.endDate}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <section>
                <Heading>Expertise</Heading>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap' as const,
                  gap: '5px 6px',
                }}>
                  {skills.map((skill, i) => (
                    <span key={i} style={{
                      fontFamily: E.sans,
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase' as const,
                      color: E.muted,
                      backgroundColor: E.tag,
                      border: `1px solid ${E.rule}`,
                      padding: '3px 8px',
                      borderRadius: 2,
                    }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Languages */}
            {languages.length > 0 && (
              <section>
                <Heading>Languages</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 7 }}>
                  {languages.map((lang, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <span style={{
                        fontFamily: E.sans,
                        fontSize: 12,
                        color: E.ink,
                        fontWeight: 600,
                      }}>
                        {lang.name}
                      </span>
                      <span style={{
                        fontFamily: E.sans,
                        fontSize: 9.5,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase' as const,
                        color: E.accentDim,
                      }}>
                        {lang.level}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <section>
                <Heading>Credentials</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 9 }}>
                  {certifications.map((cert, i) => (
                    <div key={i}>
                      <div style={{
                        fontFamily: E.sans,
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: E.ink,
                        lineHeight: 1.3,
                        marginBottom: 1,
                      }}>
                        {cert.name}
                      </div>
                      <div style={{
                        fontFamily: E.sans,
                        fontSize: 10,
                        color: E.muted,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase' as const,
                      }}>
                        {cert.issuer}{cert.date ? ` · ${cert.date}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Custom Fields */}
            {customFields.length > 0 && (
              <section>
                <Heading>Additional</Heading>
                <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 9 }}>
                  {customFields.map((field, i) => (
                    <div key={i}>
                      {field.title && (
                        <div style={{
                          fontFamily: E.serif,
                          fontSize: 13,
                          fontWeight: 700,
                          color: E.ink,
                          marginBottom: 1,
                        }}>
                          {field.title}
                        </div>
                      )}
                      {field.subtitle && (
                        <div style={{
                          fontFamily: E.sans,
                          fontSize: 10.5,
                          color: E.accent,
                          fontWeight: 600,
                          marginBottom: 1,
                          textTransform: 'uppercase' as const,
                          letterSpacing: '0.1em',
                        }}>
                          {field.subtitle}
                        </div>
                      )}
                      {field.description && (
                        <div style={{
                          fontFamily: E.sans,
                          fontSize: 11,
                          color: E.muted,
                          lineHeight: 1.5,
                        }}>
                          {field.description}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* ── Footer rule ── */}
      <div style={{
        marginTop: 12,
        paddingTop: 8,
        borderTop: `1px solid ${E.rule}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ height: 2, width: 16, backgroundColor: E.accent, borderRadius: 1 }} />
        <span style={{
          fontFamily: E.sans,
          fontSize: 8.5,
          letterSpacing: '0.4em',
          textTransform: 'uppercase' as const,
          color: E.rule,
        }}>
          References available upon request
        </span>
        <div style={{ height: 2, width: 16, backgroundColor: E.accent, borderRadius: 1 }} />
      </div>
    </div>
  );
};

export default TemplateElegant;