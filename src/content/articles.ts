import { Article } from "@/types/article";

// lib/dummy-data.ts
export const categories = [
  "All",
  "Latest",
  "Tutorials",
  "Launches",
  "Features",
  "Announcements",
];

export const allArticles: Article[] = [
  {
    title: "Building a healthy and secure software supply",
    slug: "building-a-healthy-and-secure-software-supply",
    author: "Jamie Souza",
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-5.jpg",
    category: "Features",
    content: `...`,
    tableOfContents: [],
  },
  {
    title: "Private networking WIP Managed databases",
    slug: "private-networking-wip-managed-databases",
    author: "Jamie Souza",
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-4.jpg",
    category: "Tutorials",
    content: `...`,
    tableOfContents: [],
  },
  {
    title: "Introduction to heredocs in Dockerfiles",
    slug: "introduction-to-heredocs-in-dockerfiles",
    author: "Docker Community Member Justin Chadel",
    date: "Apr 15, 2025",
    readTime: "2 min read",
    image: "/placeholder-image-2.jpg",
    category: "Tutorials",
    content: `...`,
    tableOfContents: [],
  },
  {
    title: "Security Roundup: News, Articles, Sessions",
    slug: "security-roundup-news-articles-sessions",
    author: null,
    date: "Apr 15, 2025",
    readTime: "4 min read",
    image: "/placeholder-image-3.jpg",
    category: "Announcements",
    content: `...`,
    tableOfContents: [],
  },
  {
    title: "New Product Launch: Render's Managed Redis",
    slug: "new-product-launch-renders-managed-redis",
    author: "John Doe",
    date: "Apr 14, 2025",
    readTime: "3 min read",
    image: "/placeholder-image-6.jpg",
    category: "Launches",
    content: `...`,
    tableOfContents: [],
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

export const dummyArticle = allArticles.find(
  (a) => a.title === "Building a healthy and secure software supply"
);

if (dummyArticle) {
  dummyArticle.tableOfContents = [
    {
      title: "Introduction to Supply Chain Security",
      level: 2,
      slug: "introduction",
    },
    {
      title: "Understanding the Threat Landscape",
      level: 3,
      slug: "threat-landscape",
    },
    {
      title: "Essential Security Practices",
      level: 2,
      slug: "security-practices",
    },
    { title: "1. Dependency Scanning", level: 3, slug: "dependency-scanning" },
    { title: "2. CI/CD Pipeline Integration", level: 3, slug: "ci-cd" },
    {
      title: "3. Code Signing and Verification",
      level: 3,
      slug: "code-signing",
    },
    { title: "The Future of Supply Chain Security", level: 2, slug: "future" },
    { title: "Conclusion", level: 2, slug: "conclusion" },
  ];

  dummyArticle.content = `
    <p>Securing the software supply chain is now an everyday concern for developers. As attackers increasingly target open-source components, it has become essential to adopt proactive security measures throughout the development lifecycle. Here is a comprehensive guide on how to get started and protect your applications.</p>
    
    <h2 id="introduction">Introduction to Supply Chain Security</h2>
    <p>The term "software supply chain" refers to everything that goes into your code, from open-source libraries and third-party APIs to build tools and cloud infrastructure. A vulnerability or malicious code in any of these components can compromise your entire application.</p>
    
    <h3 id="threat-landscape">Understanding the Threat Landscape</h3>
    <p>Recent high-profile attacks have demonstrated the severity of supply chain threats. Attackers are no longer just targeting the final application; they are targeting the entire ecosystem. This includes:</p>
    <ul>
      <li>Malicious code injected into open-source packages.</li>
      <li>Compromised build systems and CI/CD pipelines.</li>
      <li>Vulnerable dependencies that are not properly updated.</li>
    </ul>
    <blockquote>"The software supply chain is the new frontier of cybersecurity." – A.I. Analyst, Techinika</blockquote>

    <h2 id="security-practices">Essential Security Practices</h2>
    <p>Adopting a proactive approach is critical. Here are three core practices to integrate into your development workflow to harden your software supply chain.</p>

    <h3 id="dependency-scanning">1. Dependency Scanning</h3>
    <p>Use automated tools to scan for known vulnerabilities in your project's dependencies. Tools like Snyk, GitHub Dependabot, and Trivy can be integrated directly into your CI/CD pipeline to flag issues before they become a problem.</p>
    <p>This process should be continuous, as new vulnerabilities are discovered daily. Regularly updating your dependencies is also a vital part of this practice.</p>

    <h3 id="ci-cd">2. CI/CD Pipeline Integration</h3>
    <p>Your Continuous Integration/Continuous Deployment (CI/CD) pipeline is a prime target for attackers. Ensure it has security checks built into every stage. This includes:</p>
    <ol>
      <li>Static Application Security Testing (SAST).</li>
      <li>Dynamic Application Security Testing (DAST).</li>
      <li>Container image scanning.</li>
    </ol>
    <p>By automating these checks, you can catch vulnerabilities early in the development process, reducing the cost and effort of remediation.</p>

    <h3 id="code-signing">3. Code Signing and Verification</h3>
    <p>Cryptographically signing your code and artifacts verifies their integrity and origin. This ensures that the code you are deploying is exactly the code your team wrote and that it hasn't been tampered with. This is especially important for open-source projects and shared components.</p>
    <p>Tools like Sigstore's Cosign simplify the process of signing and verifying container images, making it accessible for any developer.</p>

    <h2 id="future">The Future of Supply Chain Security</h2>
    <p>The industry is moving towards a "zero trust" model for the software supply chain. Frameworks like the SLSA (Supply-chain Levels for Software Artifacts) are providing a roadmap for building more secure and verifiable software. The goal is to build a high level of trust and transparency into the entire process, from source code to deployment.</p>

    <h2 id="conclusion">Conclusion</h2>
    <p>Securing the software supply chain is no longer an optional step—it is a fundamental requirement. By integrating these practices into your development workflow, you can build more resilient applications and protect your users from an ever-evolving landscape of cyber threats.</p>
  `;
}
