import type { SiteInput, AboutInput, SkillGroupInput, EducationInput } from "@/lib/content/input";

/**
 * Who the site is about. Every page reads its name, contact details and links
 * from here.
 *
 * `portrait` and `resume` point at files in `public/`: "/images/portrait.png"
 * is the file `public/images/portrait.png`. The résumé buttons show a "being
 * updated" note until `RESUME_READY` in `lib/resume.ts` is set to true.
 */
export const site: SiteInput = {
    name: "Nilesh Karn",
    firstName: "Nilesh",
    lastName: "Karn",
    roles: [".NET & Full-Stack Developer", "Photographer"],
    tagline: "I design and build web applications end to end — from the data model to the last pixel.",
    availability: "Available for freelance projects",
    email: "nilesh.karn.dev@gmail.com",
    phone: "+977 9761677067",
    location: "Kathmandu, Nepal",
    timezone: "Asia/Kathmandu",
    socials: [
        { href: "https://github.com/Nelessx", label: "GitHub" },
        {
            href: "https://linkedin.com/in/nilesh-karn-0928ab283",
            label: "LinkedIn",
        },
    ],
    portrait: {
        src: "/images/portrait.png",
        alt: "Portrait (placeholder)",
        focus: { x: 0.52, y: 0.4 },
    },
    resume: "/resume.pdf",
};

/** The /about page's opening. */
export const about: AboutInput = {
    statement: "I'm a .NET developer in Kathmandu who builds web applications end to end — and enjoys the unglamorous parts as much as the polish.",
    description: [
        "I work as a .NET developer at Team Next ICT Solutions, building web applications with C#, ASP.NET Core and the ABP Framework. I joined in January 2026.",
        "I graduated in Computer Science and Information Technology (BSc CSIT) from Nagarjuna College of IT in 2026. Before .NET I trained in the MERN stack at Zylux IT Solutions, and I still build front ends in Angular, React and Next.js.",
        "Most of what I build starts as a real problem someone has and ends as something they can actually use. Outside work I take on a few freelance projects, and away from the screen I photograph the valley, mostly on foot.",
    ],
    stats: [
        { label: "Role", value: ".NET Developer" },
        { label: "Degree", value: "BSc CSIT, 2026" },
        { label: "Projects shipped", value: "8+" },
        { label: "Based in", value: "Kathmandu" },
    ],
};

/** The "Stack" lists. `track` ties a group to one track's page. */
export const skills: SkillGroupInput[] = [
    {
        category: ".NET",
        items: ["C#", "ASP.NET Core", "ABP Framework", "Entity Framework Core"],
        track: "development",
    },
    {
        category: "Frontend",
        items: ["Angular", "React.js", "Next.js", "TypeScript", "Tailwind CSS"],
        track: "development",
    },
    {
        category: "Backend",
        items: ["Node.js", "Express.js", "RESTful APIs", "JWT Authentication"],
        track: "development",
    },
    {
        category: "Database",
        items: ["PostgreSQL", "SQL Server", "MongoDB", "Mongoose", "Sequelize"],
        track: "development",
    },
    {
        category: "Tools",
        items: ["Git & GitHub", "Visual Studio", "Postman", "Vercel"],
        track: "development",
    },
];

/** Work and study, newest first. `type` is "Work", "Degree", "Certification" or "Training". */
export const education: EducationInput[] = [
    {
        degree: ".NET Developer",
        institution: "Team Next ICT Solutions",
        period: "Jan 2026 — Present",
        type: "Work",
        url: "https://teamnext.com.np/",
    },
    {
        degree: "BSc CSIT",
        institution: "Nagarjuna College of IT",
        location: "Kathmandu, Nepal",
        period: "2022 — 2026",
        type: "Degree",
    },
    {
        degree: "MERN Stack Development",
        institution: "Zylux IT Solutions",
        period: "Dec 2024 — Mar 2025",
        type: "Training",
    },
    {
        degree: "ReactJS Certification",
        institution: "Sikaai IT",
        period: "2023",
        type: "Certification",
    },
];
