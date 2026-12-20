// Event content for EvolveX - Official 1-Day Event Details

export const EVENT_DATA = {
    meta: {
        title: "EvolveX",
        edition: "AI-Powered Learning & Agent Development",
        organizer: "Association for Computing Machinery (ACM) • Dept. of CSE",
        institution: "Sagi Rama Krishnam Raju Engineering College (A)",
        location: "Chinna Amiram, Bhimavaram, W.G.Dist., A.P., INDIA – 534204",
        targetParticipants: "1st Year Students",
        dates: "23-12-2026",
        timing: "9:00 AM – 4:30 PM",
        venue: "CSE Mini Auditorium",
        fee: "Free for ACM Members • ₹30 for Non-ACM Members",
        motto: ["Engage", "Explore", "Evolve"],
        description:
            "To introduce students to the modern tools and advancements of Artificial Intelligence in academics and everyday learning. It aims to encourage smart learning techniques, improve problem-solving and critical-thinking abilities, and create awareness about emerging technologies.",
    },

    // Morning Session: AI-Powered Educational Tools
    morningTools: [
        {
            id: "notebooklm",
            name: "Google NotebookLM",
            tag: "Morning Session",
            summary:
                "Upload notes, textbooks, and syllabus for any subject—such as Maths, Physics, Chemistry, or English—and ask your doubts. It answers only from your own material so answers match what teachers taught, summarizes each unit, and turns it into an audio talk for exam revision.",
        },
        {
            id: "thea",
            name: "Thea",
            tag: "Morning Session",
            summary:
                "Turns your notes for any subject into study guides, practice questions, and mock tests. Test yourself unit by unit to find weak topics before mid-exams and semester exams, saving time on revision notes so you can spend more time practising.",
        },
        {
            id: "napkin-ai",
            name: "Napkin AI",
            tag: "Morning Session",
            summary:
                "Turns long theory paragraphs from first-year subjects like Physics, Chemistry, Electrical, and Engineering basics into flowcharts and diagrams in seconds—making them easier to remember and helping you write better exam answers.",
        },
        {
            id: "geeksforgeeks",
            name: "GeeksforGeeks",
            tag: "Morning Session",
            summary:
                "Free website explaining programming topics in simple steps with example programs. Learn C, Python, Java, Data Structures, and more from the basics, try code in its online editor, and practise problems for semester exams and lab work.",
        },
        {
            id: "visualgo",
            name: "VisuAlgo",
            tag: "Morning Session",
            summary:
                "Shows the implementation of arrays, data structures, and algorithms like sorting and searching as step-by-step animations. Makes complex textbook concepts easy to follow and builds a strong base for upcoming Data Structures courses.",
        },
    ],

    // Afternoon Session Highlights
    afternoonSessions: [
        {
            id: "hema-latha-session",
            title: "Session by Smt. D. Hema Latha",
            tag: "01:30 PM – 02:00 PM",
            desc:
                "Understand the knowledge levels (K1–K6) used in semester examination question papers and identify the cognitive level of each question. Learn to frame and present answers with appropriate structures, diagrams, examples, and explanations.",
        },
        {
            id: "ai-agent-dev",
            title: "Live AI Agent Development",
            tag: "02:30 PM – 04:00 PM",
            desc:
                "Learn what an AI agent is and how it automates everyday tasks like answering questions, planning a study schedule, or sorting information. Watch an AI agent built live step by step using simple low/no-code tools, and learn to give clear instructions and test it.",
        },
    ],

    schedule: [
        {
            day: "23-12-2026",
            title: "Morning & Afternoon Sessions",
            subtitle: "Morning: AI-Powered Educational Tools & Smart Study Demos • Afternoon: K1–K6 Exam Strategy, Prompt Engineering & Live AI Agent Development",
            sessions: [
                {
                    time: "09:00 AM – 09:30 AM",
                    title: "Addressing by Faculty Coordinator",
                    description: "Welcome address and introduction to EvolveX objectives and schedule.",
                    type: "ceremony",
                },
                {
                    time: "09:30 AM – 12:00 PM",
                    title: "Technical Session: AI-Powered Educational Tools",
                    description: "Introduction to Google NotebookLM, Thea, Napkin AI, GeeksforGeeks & VisuAlgo with live demonstrations of smart study techniques.",
                    type: "session",
                },
                {
                    time: "12:15 PM – 01:15 PM",
                    title: "Lunch Break",
                    description: "Mid-day break and networking.",
                    type: "break",
                },
                {
                    time: "01:30 PM – 02:00 PM",
                    title: "Session by Smt. D. Hema Latha, Asst. Professor, Dept. of CSE",
                    description: "Understanding K1–K6 knowledge levels in semester exam question papers and framing structured, high-scoring answers.",
                    type: "session",
                },
                {
                    time: "02:00 PM – 02:30 PM",
                    title: "Introduction to Prompt Engineering & Plugins in AI Tools",
                    description: "Effective prompting techniques and practical plugins to get better academic results from AI tools.",
                    type: "session",
                },
                {
                    time: "02:30 PM – 04:00 PM",
                    title: "Live AI Agent Development",
                    description: "Step-by-step live build of an AI agent using simple low/no-code tools to simplify study and everyday tasks.",
                    type: "lab",
                },
                {
                    time: "04:00 PM – 04:30 PM",
                    title: "Conclusion",
                    description: "Closing remarks, takeaways, and wrap-up by Team ACM.",
                    type: "ceremony",
                },
            ],
        },
    ],

    outcomes: [
        {
            icon: "sparkles",
            title: "AI-Powered Learning Awareness",
            description:
                "Gain awareness on AI-powered learning tools and understand how to use them effectively for academic purposes.",
        },
        {
            icon: "laptop",
            title: "Smarter Study Techniques",
            description:
                "Explore innovative ways to simplify complex concepts, organize study materials, and improve learning techniques.",
        },
        {
            icon: "users",
            title: "Teamwork & AI Agent Building",
            description:
                "Enhance teamwork, creativity, and critical-thinking abilities through a technical session on AI Agent development to simplify everyday tasks.",
        },
    ],

    coordinators: [
        {
            role: "Faculty Co-ordinators",
            members: [
                "Smt. D. Hema Latha, Assistant Professor, Dept. of CSE",
                "Smt. A.L. Lavanya, Assistant Professor, Dept. of CSE",
            ],
        },
        {
            role: "SBM Co-ordinator",
            members: ["M. Meghana Sathya Sri"],
        },
        {
            role: "EBM Co-ordinators",
            members: ["Ch. Abhinav Reddy", "Sk. Yasin"],
        },
    ],

    faqs: [
        {
            q: "Who can participate in EvolveX?",
            a: "EvolveX is exclusively designed for 1st year students across engineering branches.",
        },
        {
            q: "What is the registration fee?",
            a: "Entry is completely FREE (₹0) for verified ACM members and ₹30 for non-ACM members.",
        },
        {
            q: "When and where is the event held?",
            a: "23-12-2026 from 9:00 AM to 4:30 PM at the CSE Mini Auditorium, SRKR Engineering College (A), Bhimavaram.",
        },
        {
            q: "What will we cover during the day?",
            a: "Morning covers AI-powered study tools (Google NotebookLM, Thea, Napkin AI, GeeksforGeeks, VisuAlgo). Afternoon features a K1–K6 exam guidance session by Smt. D. Hema Latha, Prompt Engineering & AI Plugins, and Live AI Agent Development.",
        },
    ],
};
