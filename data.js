/* ==========================================================
   EDIT YOUR CONTENT HERE. Nothing else needs to change.
   Items marked  placeholder:true  are demo entries: replace them
   with real ones, then delete the placeholder flag.
   ========================================================== */
const DATA = {
  name: "Nur Mukti Budiman",
  role: "PPLG Student · Software & Game Development",
  school: "SMKN 2",                       // add your city: "SMKN 2 <city>"
  photo: "assets/images/profile.jpg",     // replace the file to change the photo
  tagline: "Sending a message from Earth: a student developer's archive.",

  intro: "I am a vocational high school student in the PPLG program (Pengembangan Perangkat Lunak dan Gim). I am learning to build websites, tools and games. Replace this paragraph with your own story.",
  goals: "To grow into a professional software developer, build useful products, and keep learning in public. Edit this to match your real goals.",

  /* Levels are self-rated, 0 to 100. Be honest: it reads better. */
  skills: {
    tech: [["HTML", 60], ["CSS", 55], ["JavaScript", 45], ["Python", 40], ["PHP", 35], ["Git & GitHub", 40], ["Databases (SQL)", 40]],
    soft: [["Communication", 60], ["Teamwork", 65], ["Problem solving", 55], ["Time management", 50]]
  },

  /* categories: Web Development, Mobile Development, Game Development, UI/UX Design, Other Experiments */
  projects: [
    { id: "p1", name: "Sample Web Project", cat: "Web Development", desc: "Placeholder. Describe what you built, why, and what you learned.", tech: ["HTML", "CSS", "JavaScript"], demo: "", src: "", placeholder: true },
    { id: "p2", name: "Sample UI Design", cat: "UI/UX Design", desc: "Placeholder. A design exercise or mockup.", tech: ["Figma"], demo: "", src: "", placeholder: true },
    { id: "p3", name: "Sample Experiment", cat: "Other Experiments", desc: "Placeholder. A small experiment or script.", tech: ["Python"], demo: "", src: "", placeholder: true }
  ],

  /* play: link to a playable build (itch.io, GitHub Pages...). Leave "" if none yet. */
  games: [
    { name: "Sample Game", genre: "Platformer", status: "Concept", tech: "Unity / C#", desc: "Placeholder. No playable build yet.", play: "", src: "", placeholder: true }
  ],

  log: [
    { when: "2024", title: "Started PPLG", text: "Began studying software and game development. Edit or add entries." },
    { when: "2025", title: "First web projects", text: "Placeholder. Describe a milestone." },
    { when: "PKL (add dates)", title: "Internship placeholder", text: "Add your PKL company and what you did, or delete this entry." }
  ],

  education: {
    school: "SMKN 2",
    program: "PPLG: Pengembangan Perangkat Lunak dan Gim",
    period: "20XX to 20XX",                 // edit
    /* certificates: { title, issuer, year, image: "assets/images/cert1.jpg" } */
    certificates: []
  },

  /* Put image files in assets/images/gallery/ then list them: { src, alt } */
  gallery: [],

  contact: {
    email: "your-email@example.com",        // edit
    links: [["GitHub", "https://github.com/toppatclan95-afk"]]   // add ["LinkedIn", "https://..."]
  }
};
