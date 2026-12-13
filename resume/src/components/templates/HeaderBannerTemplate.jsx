import React, { useState } from "react";
import {
  MailIcon,
  Phone,
  MapPin,
  Globe,
  Link,
  Link2,
  ExternalLink,
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  Heart,
  Calendar,
  Languages,
  User,
} from "lucide-react";
import ProgressStartLevel from "../../helper/ProgreesStartLevel";
const isEmpty = (val) => !val || (typeof val === "string" && val.trim() === "");

const Element = ({ title, children }) => {
  return (
    <div>
      <h3 className="bg-white text-gray-800/60  justify-center items-center flex rounded-r-xl h-8 uppercase font-bold">
        {title}
      </h3>
      <div className="text-gray-100 pl-4 text-[12px] items-center flex-col h-full pt-2 me-3">
        {children}
      </div>
    </div>
  );
};
const SectionHeader = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="bg-gray-800/50 text-gray-100 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
      <Icon size={12} />
      <span className="text-[10px] font-bold uppercase tracking-widest">
        {children}
      </span>
    </div>
    <div className="h-[1px] bg-gray-200 flex-grow" />
  </div>
);

const HeaderBannerTemplate = ({
  data,
  template,
  bg_image = "transparent", // default color
  shape_image = "rounded-xl",
}) => {
  const {
    profile = {},
    contact = {},
    work = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    interests = [],
  } = data || {};

  const headerBg = "#2D3748"; // Top Banner Color

  const contactItems = [
    { icon: MailIcon, value: contact.email },
    { icon: Phone, value: contact.phone },
    { icon: MapPin, value: contact.location },
    { icon: Globe, value: contact.website },
    { icon: Link, value: contact.linkedin },
    { icon: Link2, value: contact.github },
  ].filter((i) => !isEmpty(i.value));

  return (
    <div className="w-full h-full  bg-gray-800/50 font-sans shadow-xl border  border-gray-100    flex flex-col">
      {/* ================= TOP HEADER BANNER ================= */}
      <div className="w-full p-8 text-center bg-[#2D374]">
        <h1 className="text-3xl font-black tracking-widest text-gray-100 uppercase">
          {profile.fullName || "Your Name"}
        </h1>
        {!isEmpty(profile.designation) && (
          <p className="text-sm font-medium uppercase tracking-widest  text-gray-100/80 inline-block px-4 py-1 ">
            {profile.designation}
          </p>
        )}
      </div>

      {/* ================= TWO COLUMN BODY LAYOUT ================= */}
      <div className="flex flex-1">
        {/* LEFT COLUMN (Photo, Profile details, Info) */}
        <div className="w-1/3   bg-gray-800/ border-gray-100 pr-6 space-y-6">
          {/* Photo Slot */}
          <div className="flex justify-center ml-6 pb-2">
            {profile.profilePreviewUrl ? (
              <img
                src={profile.profilePreviewUrl}
                alt="profile"
                className={`w-32 h-40 ${shape_image}  object-cover border-4 border-white shadow-md`}
                style={{
                  backgroundColor: bg_image, // safe fallback
                }}
              />
            ) : (
              <div className="w-32 h-32 rounded-xl flex items-center justify-center bg-gray-200 border-2 border-dashed border-gray-300 text-gray-400">
                <User size={40} />
              </div>
            )}
          </div>

          {/* About Me */}
          {!isEmpty(profile.summary) && (
            <Element title="About me">
              <p className="text-xs text-justify  whitespace-pre-wrap">
                {profile.summary}
              </p>
              {contactItems.length > 0 && (
                <div className="mt-3">
                  {contactItems.map(({ icon: Icon, value }, i) => (
                    <div key={i} className="text-xs break-all">
                      <div className="flex  gap-2.5 mb-1">
                        <Icon
                          size={18}
                          className="stroke-1 stroke-gray-800/80   rounded p-[0.5px] bg-white text-gray-800/50 "
                        />
                        <span className="whitespace-pre-wrap wrap-break-words">
                          {value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Element>
          )}

          {/* Contact Information */}

          {/* Personal Interests */}
          {interests.length > 0 && (
            <Element title="Personal">
              {interests.map((name, i) => (
                <li key={i} className=" py-0.5  font-medium">
                  {name}
                </li>
              ))}
            </Element>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <Element title="Languages">
              {languages.map((l, i) => (
                <div
                  key={i}
                  className="text-xs flex justify-between items-center mb-1.5 me-3.5"
                >
                  <span className="font-medium">{l.name}</span>
                  <ProgressStartLevel
                    progress={l.progress}
                    color="text-white"
                    fill="fill-gray-200"
                  />
                </div>
              ))}
            </Element>
          )}

          {/* Skills Tag Cloud */}
          {skills.length > 0 && (
            <Element title="Skills">
              {skills.map((s, i) => (
                <div className="flex justify-between me-3">
                  <li key={i} className="font-medium">
                    {s.name}
                  </li>
                  <ProgressStartLevel
                    progress={s.progress}
                    color="text-white"
                    fill="fill-gray-200"
                  />
                </div>
              ))}
            </Element>
          )}
        </div>

        {/* RIGHT COLUMN (Main Content: Experience, Projects, Education) */}
        <div className="w-2/3  p-8 space-y-8 bg-white rounded-tl-3xl  ">
          {/* Work Experience */}
          {work.length > 0 && (
            <div>
              <SectionHeader icon={BriefcaseBusiness}>Experience</SectionHeader>
              <div className="space-y-5 pl-1">
                {work.map((job, i) => (
                  <div
                    key={i}
                    className="relative border-l-2 border-gray-200 pl-4 ml-1"
                  >
                    <div className="absolute w-2.5 h-2.5 bg-gray-400 rounded-full -left-[6px] top-1.5 border border-white" />
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1">
                      <h4 className="text-sm font-bold text-gray-900">
                        {job.role}
                      </h4>
                      {(job.startDate || job.endDate) && (
                        <span className="text-[10px] font-semibold text-gray-400 shrink-0 flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded">
                          <Calendar size={10} /> {job.startDate} –{" "}
                          {job.endDate || "Present"}
                        </span>
                      )}
                    </div>
                    {!isEmpty(job.company) && (
                      <p className="text-xs font-semibold text-gray-500 mb-1.5">
                        {job.company}
                      </p>
                    )}
                    {!isEmpty(job.description) && (
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                        {job.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Projects */}
          {projects.length > 0 && (
            <div>
              <SectionHeader icon={FolderGit2}>Projects</SectionHeader>
              <div className="grid grid-cols-1 gap-3 pl-1">
                {projects.map((p, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/20 hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                      <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                        {p.title}
                      </h4>
                      <div className="flex items-center gap-3">
                        {!isEmpty(p.github) && (
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-semibold flex items-center gap-1 text-gray-500 hover:text-gray-900 hover:underline"
                          >
                            <Link size={11} /> Source
                          </a>
                        )}
                        {!isEmpty(p.liveDemo) && (
                          <a
                            href={p.liveDemo}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-semibold flex items-center gap-1 text-gray-500 hover:text-gray-900 hover:underline"
                          >
                            <ExternalLink size={11} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                    {!isEmpty(p.description) && (
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {p.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Block */}
          {education.length > 0 && (
            <div>
              <SectionHeader icon={GraduationCap}>Education</SectionHeader>
              <div className="space-y-4 pl-1">
                {education.map((ed, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-start gap-4"
                  >
                    <div>
                      {!isEmpty(ed.degree) && (
                        <h4 className="text-xs font-bold text-gray-900 uppercase">
                          {ed.degree}
                        </h4>
                      )}
                      {!isEmpty(ed.school) && (
                        <p className="text-xs font-medium text-gray-500">
                          {ed.school}
                        </p>
                      )}
                      {!isEmpty(ed.description) && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {ed.description}
                        </p>
                      )}
                    </div>
                    {(ed.startDate || ed.endDate) && (
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0 bg-gray-100 px-2 py-0.5 rounded">
                        {ed.startDate} – {ed.endDate || "Present"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications Block */}
          {certifications.length > 0 && (
            <div>
              <SectionHeader icon={Award}>Certifications</SectionHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-1">
                {certifications.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs p-2 rounded border border-gray-100 bg-gray-50/50"
                  >
                    <span className="font-medium text-gray-700 truncate mr-2">
                      {c.title}
                      {c.issuer ? ` (${c.issuer})` : ""}
                    </span>
                    {!isEmpty(c.year) && (
                      <span className="text-[10px] font-bold text-gray-400 shrink-0">
                        {c.year}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeaderBannerTemplate;