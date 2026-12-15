export type Job = {
  company: string;
  url: string;
  time: string;
  position: string;
};

const jobs: Job[] = [
  {
    company: "Walmart Global Tech",
    url: "https://tech.walmart.com/content/walmart-global-tech/en_us.html",
    time: "May 2025 - Present",
    position: "Software Engineer (Contractor)",
  },
  {
    company: 'SEAR Labs',
    url: 'https://searlab.uta.edu/',
    time: 'July 2024 - May 2025',
    position: 'Research Volunteer',
  },
  {
    company: "University of Texas at Arlington",
    url: "https://www.uta.edu/",
    time: "August 2023 - May 2024",
    position: "Graduate Teaching Assistant",
  },
  {
    company: "Apple Inc",
    url: 'https://apple.com/',
    time: 'July 2018 - July 2022',
    position: 'Software Engineer (Contractor)',
  }
];

export default jobs;
