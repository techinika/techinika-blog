// lib/dummy-data.ts

export const mainArticle = {
  title: "Building a healthy and secure software supply",
  author: "Jamie Souza",
  date: "Apr 15, 2025",
  readTime: "4 min read",
  image: "/image.png",
  category: "tutorials",
  content:
    "Securing the software supply chain is now an everyday concern for developers. As attackers increasingly target open-source components...",
};

export const secondaryArticles = [
  {
    title: "Introduction to heredocs in Dockerfiles",
    author: "Docker Community Member Justin Chadel",
    date: "Apr 15, 2025",
    readTime: "2 min read",
    image: "/image.png",
    content:
      "Guest post by Docker Community Member Justin Chadel. This post originally appeared here. As of a couple weeks ago, Docker's...",
  },
  {
    title: "Security Roundup: News, Articles, Sessions",
    author: null,
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/image.png",
    content:
      "With the eyes of the security world converging on Black Hat USA next week, now is a good time to remember that building...",
  },
];

export const allArticles = [
  {
    title: "Private networking WIP Managed databases",
    author: "Jamie Souza",
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-4.jpg",
    category: "tutorials",
    content:
      "Docker is totaling up to more than 318 billion downloads of container images. With millions of applications available on Docker Hub, container-based applications are popular and make an easy way to get started.",
  },
  ...secondaryArticles,
];
