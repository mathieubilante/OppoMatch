// Constantes du formulaire - centralisées
export const DOMAINS = [
  "Informatique",
  "Génie",
  "Commerce",
  "Marketing",
  "Santé",
  "Finance",
  "Design",
  "RH",
  "Logistique",
  "Agriculture"
];

export const DIPLOMAS = [
  "Bac",
  "Licence",
  "Master 1",
  "Master 2",
  "Doctorat",
  "Diplôme professionnel",
  "BTS",
  "DUT"
];

export const WEST_AFRICA_COUNTRIES = {
  "Bénin": { code: "+229", cities: ["Cotonou", "Porto-Novo", "Parakou", "Abomey"] },
  "Burkina Faso": { code: "+226", cities: ["Ouagadougou", "Bobo-Dioulasso", "Koudougou", "Ouahigouya"] },
  "Côte d'Ivoire": { code: "+225", cities: ["Abidjan", "Yamoussoukro", "Bouaké", "Daloa"] },
  "Gambie": { code: "+220", cities: ["Banjul", "Serekunda", "Brikama", "Lamin"] },
  "Ghana": { code: "+233", cities: ["Accra", "Kumasi", "Takoradi", "Tema"] },
  "Guinée": { code: "+224", cities: ["Conakry", "Kindia", "Mamou", "Labé"] },
  "Guinée-Bissau": { code: "+245", cities: ["Bissau", "Bafatá", "Gabu", "Cacheu"] },
  "Liberia": { code: "+231", cities: ["Monrovia", "Gbarnga", "Kakata", "Greenville"] },
  "Mali": { code: "+223", cities: ["Bamako", "Gao", "Timbuktu", "Ségou"] },
  "Niger": { code: "+227", cities: ["Niamey", "Maradi", "Agadez", "Zinder"] },
  "Nigeria": { code: "+234", cities: ["Lagos", "Abuja", "Ibadan", "Kano"] },
  "Sénégal": { code: "+221", cities: ["Dakar", "Thiès", "Kaolack", "Saint-Louis"] },
  "Sierra Leone": { code: "+232", cities: ["Freetown", "Bo", "Kenema", "Koinadugu"] },
  "Togo": { code: "+228", cities: ["Lomé", "Sokodé", "Kara", "Kpalimé"] }
};

export const SKILLS_BY_SECTOR = {
  "Informatique": ["React", "Node.js", "Python", "Java", "SQL", "DevOps", "Cloud (AWS/GCP)", "Docker", "Git"],
  "Design": ["Figma", "Adobe XD", "UI/UX", "Prototypage", "Web Design", "Design graphique", "Motion Design"],
  "Marketing": ["Marketing Digital", "SEO", "Content Marketing", "Analytics", "Social Media", "Email Marketing", "Publicité"],
  "Finance": ["Excel", "Comptabilité", "Analyse financière", "Audit", "Budget", "Trésorerie", "Reporting"],
  "RH": ["Recrutement", "Paie", "SIRH", "Communication", "Formation", "Gestion talento", "Négociation"],
  "Vente": ["Prospection", "Négociation", "CRM", "B2B", "B2C", "Closing", "Customer Service"],
  "Gestion": ["Gestion de projet", "Agile/Scrum", "Leadership", "Planification", "Reporting", "Budgeting", "Analyse"]
};

export const JOB_TYPES = [
  "CDI",
  "CDD",
  "Stage",
  "Freelance",
  "Alternance",
  "Contrat court terme",
  "Temps partiel"
];

export const ZONES = [
  "Locale",
  "National",
  "International",
  "Remote",
  "Hybride"
];

export const QUICK_ACTIONS = [
  {
    icon: "📄",
    label: "Améliore mon CV",
    prompt: "Analyse mon CV et donne-moi 5 conseils concrets pour l'améliorer et décrocher plus d'entretiens."
  },
  {
    icon: "🎤",
    label: "Prépare un entretien",
    prompt: "Prépare-moi pour un entretien d'embauche. Quelles sont les questions les plus fréquentes ?"
  },
  {
    icon: "✉️",
    label: "Lettre de motivation",
    prompt: "Aide-moi à rédiger une lettre de motivation percutante pour un poste informatique."
  },
  {
    icon: "🌍",
    label: "Travailler à l'étranger",
    prompt: "Je veux travailler à l'international. Quels pays offrent les meilleures opportunités ?"
  }
];
