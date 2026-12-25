export interface RoadmapStep {
  id: string;
  title: string;
  desc: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  resources: { label: string; url: string }[];
}

export interface RoadmapTrack {
  id: string;
  title: string;
  steps: RoadmapStep[];
}

export const roadmapTracks: RoadmapTrack[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    steps: [
      {
        id: 'html', title: 'HTML', duration: '1 week', level: 'beginner',
        desc: 'Learn the building blocks of every webpage: structure, tags, forms and semantic HTML5.',
        resources: [
          { label: 'MDN HTML Guide', url: 'https://developer.mozilla.org/en-US/docs/Learn/HTML' },
          { label: 'freeCodeCamp HTML', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
        ],
      },
      {
        id: 'css', title: 'CSS', duration: '2 weeks', level: 'beginner',
        desc: 'Style your pages with layouts, flexbox, grid, animations and responsive design.',
        resources: [
          { label: 'CSS Tricks', url: 'https://css-tricks.com' },
          { label: 'Flexbox Froggy', url: 'https://flexboxfroggy.com' },
        ],
      },
      {
        id: 'js', title: 'JavaScript', duration: '4 weeks', level: 'beginner',
        desc: 'Make pages interactive: DOM manipulation, events, the fetch API and modern ES6+ syntax.',
        resources: [
          { label: 'javascript.info', url: 'https://javascript.info' },
          { label: 'Eloquent JavaScript', url: 'https://eloquentjavascript.net' },
        ],
      },
      {
        id: 'react', title: 'React', duration: '4 weeks', level: 'intermediate',
        desc: 'Build modern UIs with components, hooks, state management and React Router.',
        resources: [
          { label: 'React Docs', url: 'https://react.dev' },
          { label: 'Scrimba React Course', url: 'https://scrimba.com/learn/learnreact' },
        ],
      },
      {
        id: 'ts', title: 'TypeScript', duration: '2 weeks', level: 'intermediate',
        desc: 'Add type safety to your JavaScript: interfaces, generics and strict mode.',
        resources: [
          { label: 'TypeScript Docs', url: 'https://www.typescriptlang.org/docs/' },
          { label: 'Total TypeScript', url: 'https://www.totaltypescript.com' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    steps: [
      {
        id: 'node', title: 'Node.js', duration: '2 weeks', level: 'intermediate',
        desc: 'Run JavaScript on the server: modules, the file system, streams and the npm ecosystem.',
        resources: [
          { label: 'Node.js Docs', url: 'https://nodejs.org/en/docs' },
          { label: 'Node.js Tutorial', url: 'https://www.w3schools.com/nodejs/' },
        ],
      },
      {
        id: 'express', title: 'Express.js', duration: '2 weeks', level: 'intermediate',
        desc: 'Build REST APIs: routes, middleware, error handling and the request and response lifecycle.',
        resources: [
          { label: 'Express Docs', url: 'https://expressjs.com' },
          { label: 'REST API Tutorial', url: 'https://restfulapi.net' },
        ],
      },
      {
        id: 'database', title: 'Databases', duration: '3 weeks', level: 'intermediate',
        desc: 'Work with MySQL and the basics of MongoDB: schemas, queries, joins and indexing.',
        resources: [
          { label: 'MySQL Tutorial', url: 'https://www.mysqltutorial.org' },
          { label: 'MongoDB University', url: 'https://university.mongodb.com' },
        ],
      },
      {
        id: 'auth', title: 'Auth and Security', duration: '1 week', level: 'intermediate',
        desc: 'JWT tokens, password hashing, OAuth basics and securing your API endpoints.',
        resources: [
          { label: 'JWT.io', url: 'https://jwt.io/introduction' },
          { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
        ],
      },
    ],
  },
  {
    id: 'freelancing',
    title: 'Freelancing',
    steps: [
      {
        id: 'portfolio-build', title: 'Build a portfolio', duration: '1 week', level: 'beginner',
        desc: 'Create 2 or 3 projects that showcase your skills. Quality over quantity, so make them polished.',
        resources: [
          { label: 'Portfolio tips', url: 'https://www.freecodecamp.org/news/how-to-build-a-developer-portfolio-website/' },
        ],
      },
      {
        id: 'proposals', title: 'Writing proposals', duration: '3 days', level: 'beginner',
        desc: 'Write cover letters that get replies: personalise them, show your value and ask good questions.',
        resources: [
          { label: 'Proposal guide', url: 'https://www.toptal.com/freelance/how-to-write-a-freelance-proposal' },
        ],
      },
      {
        id: 'pricing', title: 'Pricing your work', duration: '3 days', level: 'beginner',
        desc: 'How to set rates as a fresher, scope projects correctly and avoid undercharging.',
        resources: [
          { label: 'Freelance pricing guide', url: 'https://www.and.co/the-freelance-rates-explorer' },
        ],
      },
      {
        id: 'client', title: 'Client communication', duration: '1 week', level: 'beginner',
        desc: 'Manage expectations, deliver updates, handle revisions and earn testimonials.',
        resources: [
          { label: 'Client communication tips', url: 'https://toggl.com/blog/client-communication' },
        ],
      },
      {
        id: 'first-gig', title: 'Land your first gig', duration: 'Ongoing', level: 'beginner',
        desc: 'Apply consistently on FreshFly, customise every proposal, follow up and keep improving.',
        resources: [{ label: 'Browse FreshFly jobs', url: '/jobs' }],
      },
    ],
  },
];

export const ROADMAP_TOTAL = roadmapTracks.reduce((sum, t) => sum + t.steps.length, 0);