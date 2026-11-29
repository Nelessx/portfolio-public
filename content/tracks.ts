import type { TrackInput, TestimonialInput } from "@/lib/content/input";

/**
 * The site's sections ("tracks"), in the order they appear. Each gets its own
 * page at /{slug}.
 *
 * `layout` decides what the page lists:
 *   "work"     projects, from content/projects.ts
 *   "gallery"  photo sets, from content/galleries.ts
 *   "writing"  notes, from the Markdown files in content/notes/
 *
 * `room` is optional: "dark" or "paper" fixes that page's background whatever
 * the visitor's theme; leave it out to follow the theme. `offers`, `process`
 * and `faqs` are optional and fill the "Work with me" part of a track page.
 * Add `hidden: true` to take a track off the site without deleting it.
 */
export const tracks: TrackInput[] = [
    {
        slug: "development",
        title: "Development",
        layout: "work",
        tagline: "Full-stack web applications, built end to end.",
        summary: "Interfaces, the APIs behind them, and the data underneath. Most of what I build starts as somebody's real problem and ends as something they can actually use.",
        offers: [
            {
                audience: "Kathmandu businesses running on a Facebook page and a phone number, who need a real site people can find on Google",
                includes: [
                    "Up to 5 pages, written and laid out with you Works properly on a phone, which is where your customers are Contact form that reaches your inbox Google Search setup so you show up when people look for you An admin panel so you can edit text and photos yourself Hosting set up and handed over in your name",
                ],
                name: "Business website build",
                price: "From NPR 35,000",
                summary: "A fast, mobile-first site you own outright — not a template on someone else's platform with a monthly fee attached. Built so you can update the text yourself without calling me.",
                turnaround: "2–3 weeks",
            },
            {
                audience: "Founders who tested an idea by hand — on paper, in spreadsheets, over WhatsApp — and need the first working version",
                includes: [
                    "Scoping session to cut the idea down to what ships first User accounts and secure login The core feature, working end to end Admin dashboard so you can see what's happening Deployed live, with the code handed to you Two weeks of fixes after launch",
                ],
                name: "Web app build",
                price: "From NPR 120,000",
                summary: "The smallest version of your product that real users can actually use. Accounts, a database, an admin view, and the one feature that makes it worth using. Built to be added to, not thrown away.\n",
                turnaround: "6–10 weeks",
            },
        ],
        process: [
            {
                detail: "A call or a long message, either is fine. I want to hear the problem in your words before I start suggesting solutions. No charge, no obligation.",
                title: "You tell me what you need",
            },
            {
                detail: "I write down exactly what you get, what it costs, and when. If your idea is bigger than your budget, this is where we cut it down to the part that earns its money first — and I will tell you if that is what is happening.\n",
                title: "We agree what ships first",
            },
            {
                detail: "You get a live link from the first week. It will look unfinished, and that is the point — you see progress as it happens instead of waiting six weeks for a reveal that misses.\n",
                title: "I build it where you can watch",
            },
            {
                detail: "You use the real thing on your own phone and tell me what is wrong. Two rounds of changes are included. This is the step people rush and then regret, so take your time here.\n",
                title: "You review a working version",
            },
            {
                detail: "Hosting, domain and accounts in your name, not mine. You get the code and the logins. If you never speak to me again, everything still works and nothing is held hostage.\n",
                title: "It goes live in your name",
            },
        ],
        faqs: [
            {
                answer: "You do not, yet — that is a fair thing to be worried about with anyone you have not worked with. Two things make it survivable: I take payment in stages against work you have already seen, so you are never far ahead of what has been delivered, and everything lives in your accounts from the first week. If I vanished tomorrow, another developer could pick it up on Monday.\n",
                question: "How do I know you will not disappear halfway through?",
            },
            {
                answer: "You can edit it yourself. Text, photos and prices go in an admin panel built for someone who is not technical, and I will walk you through it before handover. Layout and new features need me — I will be straight about which side of that line a request falls on.\n",
                question: "Can I edit the site myself afterwards, or do I have to pay you every time?",
            },
            {
                answer: "For a simple brochure site, sometimes you should — and I will say so rather than take the work. A build makes sense when you need something those cannot do: a booking system, a real product catalogue, something wired into how your business actually runs. Otherwise you are paying me to rebuild a template.\n",
                question: "Why not just use Wix or a WordPress theme?",
            },
            {
                answer: "Normal, and not a problem. Most people arrive with a problem rather than a specification. Step two exists for this — we turn the rough idea into a written scope before you commit to anything. If it turns out you need something I do not build, I will point you at who does.\n",
                question: "What if I do not know exactly what I want yet?",
            },
            {
                answer: "Yes. I am in Kathmandu and work across time zones regularly. Payment in another currency is fine — pick that option on the enquiry form and I will send an invoice you can actually pay.\n",
                question: "Do you work with people outside Nepal?",
            },
        ],
    },
    {
        slug: "photography",
        title: "Photography",
        layout: "gallery",
        room: "page",
        noun: "set",
        tagline: "The reflections of light pigments.",
        summary: "Work made away from the screen. Mostly available light, mostly on foot, usually somewhere in the valley.",
    },
    {
        slug: "notes",
        title: "Notes",
        layout: "writing",
        tagline: "Build logs, lessons from work, and things worth writing down.",
        summary: "Short write-ups on what I build and what I learn along the way: engineering decisions, small how-tos, and the occasional thing that didn't work.",
    },
];

/** Quotes from people you worked with. `track` is the track page they show on. */
export const testimonials: TestimonialInput[] = [];
