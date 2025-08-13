// lib/dummy-data.ts
export const categories = [
  "All",
  "Latest",
  "Tutorials",
  "Launches",
  "Features",
  "Announcements",
];

export const allArticles = [
  {
    title: "Building a healthy and secure software supply",
    author: "Jamie Souza",
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-5.jpg",
    category: "Features",
    content: `...`,
  },
  {
    title: "Private networking WIP Managed databases",
    author: "Jamie Souza",
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-4.jpg",
    category: "Tutorials",
    content: `...`,
  },
  {
    title: "Introduction to heredocs in Dockerfiles",
    author: "Docker Community Member Justin Chadel",
    date: "Apr 15, 2025",
    readTime: "2 min read",
    image: "/placeholder-image-2.jpg",
    category: "Tutorials",
    content: `...`,
  },
  {
    title: "Security Roundup: News, Articles, Sessions",
    author: null,
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-3.jpg",
    category: "Announcements",
    content: `...`,
  },
  {
    title: "New Product Launch: Render's Managed Redis",
    author: "John Doe",
    date: "Apr 14, 2025",
    readTime: "3 min read",
    image: "/placeholder-image-6.jpg",
    category: "Launches",
    content: `...`,
  },
];

export const featuredVideo = {
  title: "The Future of AI in Web Development",
  url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
  description:
    "A deep dive into how artificial intelligence is changing the landscape of web development, from code generation to automated testing.",
  learnMore: [
    {
      title: "Watch on YouTube",
      href: "https://youtube.com/watch?v=dQw4w9WgXcQ",
    },
    { title: "Read Our AI Article", href: "#" },
  ],
};

export const trendingTechnologies = [
  {
    name: "AI & Machine Learning",
    description:
      "The latest breakthroughs in neural networks, large language models, and their real-world applications.",
    learnMore: [
      { title: "Official Docs", href: "#" },
      { title: "Explore AI Tools", href: "#" },
    ],
  },
  {
    name: "WebAssembly",
    description:
      "Bringing high-performance code to the browser with a powerful, low-level binary format.",
    learnMore: [
      { title: "W3C Spec", href: "#" },
      { title: "Our Tutorial", href: "#" },
    ],
  },
  {
    name: "Edge Computing",
    description:
      "Processing data closer to the source to reduce latency and improve security for IoT and web apps.",
    learnMore: [
      { title: "Cloudflare Docs", href: "#" },
      { title: "Read Whitepaper", href: "#" },
    ],
  },
];

export const featuredStartup = {
  name: "Synthetica AI",
  logo: "/placeholder-logo.svg",
  description:
    "Synthetica AI is a startup building a no-code platform for creating synthetic datasets, helping train machine learning models faster and more affordably.",
  learnMore: [
    { title: "Visit Website", href: "#" },
    { title: "Read Press Release", href: "#" },
  ],
};

export const quickByte = {
  title: "Quick Byte: The JavaScript `Promise.all` trick",
  content:
    "Use `Promise.all` with `await` to run multiple asynchronous operations in parallel, significantly improving performance.",
  link: "#",
};
