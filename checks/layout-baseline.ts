const menu = ["Open menu", "/", "/members", "/faq", "/gallery", "/projects", "/contact", "/rush"]
  .map(label => "header " + label);
const shared = [...menu, ...[
  "Instagram", "LinkedIn", "Email", "GitHub", "/", "/members", "/faq", "/gallery",
  "/projects", "/contact", "/rush", "#", "#", "https://www.instagram.com/ktpneu/",
  "https://www.linkedin.com/company/kappa-theta-pi-omega-chapter/",
  "mailto:ktp.northeastern@gmail.com", "https://github.com/ktpNortheastern",
  "https://www.kappathetapi.org/", "https://www.kappathetapi.org/about/history",
  "https://ktpmerch.com/Ktpmerch/shop/home",
].map(label => "footer " + label)];

// Remove each entry in the PR that fixes it. Keep repeated labels for distinct controls.
export const baseline: Record<string, { issue: string; labels: string[] }> = {
  "390 / tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/44", labels: [...shared, "/members", "/faq"] },
  "390 /ci-missing-page tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/40", labels: shared },
  "390 /contact tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/41", labels: [...shared, "input text", "input email", "SendSend→→"] },
  "390 /faq tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/42", labels: shared },
  "390 /gallery tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/43", labels: menu },
  "390 /members tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/45", labels: [...shared, "Jump to a class"] },
  "390 /projects tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/46", labels: shared },
  "390 /rush tap": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/47", labels: [
    ...shared, "https://docs.google.com/forms/d/e/1FAIpQLSdOOtrz029JD4sbGDL0VcgNzS_qOYyQn-uq3AyqMSTH8tB98A/viewform",
  ] },
  "768 /members clip": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/48", labels: [
    "Gabriella Montalvo γ", "VP New Member Education", "VP New Member Education", "Gavin Normand γ",
    "VP Technical Development", "Mihika Chalasani γ", "VP Technical Development", "Jerome Rodrigo δ",
    "VP Internal Ops", "Som Shrivastava γ", "VP Philanthropy", "Ifeoluwa Adeyosoye γ",
    "Maria Samos Rivas γ", "Max Siebengartner", "Amogh Athimamula", "Sienna Hargreaves",
    "Michael Schembri", "Christopher Tighe III", "Ifeoluwa Adeyosoye", "Abigail Bernstein",
    "Mihika Chalasani", "Zachary Fuderanan", "Gabriella Montalvo", "Maria Samos Rivas",
    "Julia Rowniewski", "Anirudh Gopalan", "Madalynn Nenninger", "Madeline Peskens",
    "Adheep Rampure", "Preeth Somanchi", "Sebastien de Verbigier", "Michael Brennan",
    "Richard Ferrentino", "Erika Von Kirchbach", "Francesca Pendus", "Armina Parvaresh Rizi",
    "Vince Schacknies", "William Anderson", "Gayatri Kondabathini", "Clara Santodomingo",
    "Hannah Adeleye", "Nicholas Yokaitis", "Juliana Guarrera",
  ] },
  "1024 /members clip": { issue: "https://github.com/ktpNortheastern/ktpwebsite/issues/39", labels: [
    "Gabriella Montalvo γ", "VP New Member Education", "VP New Member Education", "VP Technical Development",
    "VP Technical Development", "Ifeoluwa Adeyosoye γ", "Maria Samos Rivas γ", "Amogh Athimamula",
    "Christopher Tighe III", "Ifeoluwa Adeyosoye", "Madalynn Nenninger", "Sebastien de Verbigier",
    "Erika Von Kirchbach", "Armina Parvaresh Rizi", "Gayatri Kondabathini", "Clara Santodomingo",
    "Zachary Fuderanan",
  ] },
};
