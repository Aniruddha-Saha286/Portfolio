/* Update this file to change both the website and the downloadable CV.
   Keep dated lists newest first. Add only confirmed links and credentials. */
(() => {
  const github = "https://github.com/Aniruddha-Saha286";
  const email = "sahaaniruddha2004@gmail.com";

  window.portfolio = {
    name: "Aniruddha Saha",
    role: "Software development & applied machine learning",
    location: "Dhaka, Bangladesh",
    bio: "I’m interested in how software and machine learning can solve practical problems with real-world data. My projects range from a search tool for academic resources to a verified campus carpooling platform. Alongside my computer vision thesis, I’m exploring natural language processing and data engineering. I’m looking for an internship where I can contribute to projects like these and learn from an engineering team.",
    photo: "assets/profile-transparent.webp",
    cvPhoto: "assets/profile.jpg",
    cvFilename: "Aniruddha_Saha_CV.pdf",
    repositories: github + "?tab=repositories",
    contacts: [
      { label: "GitHub", value: "github.com/Aniruddha-Saha286", url: github, icon: "github" },
      { label: "Codeforces", value: "codeforces.com/profile/ani_saha2003", url: "https://codeforces.com/profile/ani_saha2003", icon: "codeforces" },
      { label: "Email", value: email, url: "mailto:" + email, icon: "email" },
    ],
    education: [
      {
        institution: "BRAC University",
        qualification: "B.Sc. in Computer Science and Engineering",
        status: "10th semester · In progress",
        details: "Coursework in artificial intelligence, algorithms, databases, computer graphics, and software systems.",
      },
      {
        institution: "Birshreshtha Noor Mohammad Public College",
        qualification: "Higher Secondary Certificate (HSC)",
        status: "GPA 5.00 / 5.00",
      },
      {
        institution: "Ideal School and College",
        qualification: "Secondary School Certificate (SSC)",
        status: "GPA 5.00 / 5.00",
      },
    ],
    experience: [],
    research: [
      {
        title: "Undergraduate thesis in computer vision",
        organization: "BRAC University",
        status: "In progress",
        description: "Exploring video understanding, medical image analysis, and object detection.",
      },
    ],
    skills: [
      { category: "Programming languages", items: ["Python", "C", "JavaScript", "TypeScript", "PHP"] },
      { category: "Machine learning & AI", items: ["Computer vision", "Natural language processing (NLP)", "Applied AI", "Open-source models"] },
      { category: "Frameworks & runtime", items: ["React", "Node.js", "Express", "Flask"] },
      { category: "Web development", items: ["HTML", "CSS", "Tailwind CSS", "Bootstrap"] },
      { category: "Databases", items: ["MySQL", "MongoDB"] },
      { category: "Developer tools", items: ["Git", "GitHub", "Jupyter Notebook", "Vite", "Cloudinary", "VS Code", "Vercel"] },
    ],
    projects: [
      {
        name: "The Thesis Archive",
        problem: "University students need a single place to find theses, papers, and datasets.",
        implementation: "Built search across ten open sources and a local archive, with thesis-topic checks and a personal research library.",
        technologies: ["React", "Vite", "Tailwind CSS", "Node.js", "Express", "MongoDB"],
        repository: github + "/Thesis-Archieve",
        demo: "https://thesis-archieve.vercel.app",
      },
      {
        name: "Campus Ride Sharing",
        problem: "Students need a way to coordinate carpools with other verified members of their university.",
        implementation: "Built one-time and recurring routes, university email verification, contact sharing after seat acceptance, simulated cost splitting, and rider ratings.",
        technologies: ["MongoDB", "Express", "React", "Node.js", "Cloudinary"],
        repository: github + "/Campus-Ride-Sharing",
      },
      {
        name: "GameZone Portal",
        problem: "A gaming lounge needs to track available rooms and manage bookings across roles.",
        implementation: "Built a CSE370 portal with MySQL-backed availability checks and separate dashboards for admins, hosts, players, and visitors.",
        technologies: ["PHP", "MySQL", "HTML", "CSS", "Bootstrap"],
        repository: github + "/Gamezone-_12",
      },
      {
        name: "Imposter Rumor Scanner",
        problem: "Misleading claims often circulate as screenshots.",
        implementation: "Built a web interface for uploading images of suspected misinformation and reviewing the scan results.",
        technologies: ["HTML", "CSS", "JavaScript", "Vercel"],
        repository: github + "/Imposter-Rumor-Scanner",
        demo: "https://imposter-rumor-scanner.vercel.app",
      },
      {
        name: "CSE Lab Finder",
        problem: "Students need to know which labs are free before heading across campus.",
        implementation: "Built a timetable checker that filters lab availability by room, day, and time slot and shows weekly schedules.",
        technologies: ["HTML", "CSS", "JavaScript"],
        repository: github + "/CSE-LAB-Finderr",
        demo: "https://cse-lab-finderr.vercel.app",
      },
      {
        name: "Alpha-Beta Simulator",
        problem: "A static game tree hides the order in which search evaluates and prunes branches.",
        implementation: "Built a step-by-step Minimax and alpha-beta pruning visualizer with preset and custom game trees.",
        technologies: ["HTML", "CSS", "JavaScript", "Minimax", "Alpha-beta pruning"],
        repository: github + "/Alpha-beta-simulator",
        demo: "https://alpha-beta-simulator.vercel.app",
      },
    ],
  };
})();
