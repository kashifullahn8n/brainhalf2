import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesToCapture = [
  'professional',
  'modern',
  'minimalist-ivory',
  'creative',
  'elegant',
  'two-column',
  'high-impact-tech',
  'sidebar-premium'
];

const dummyData = {
  "selectedTemplate": "modern",
  "cvData": {
    "personalInfo": {
      "firstName": "Alex",
      "lastName": "Chen",
      "jobTitle": "Senior Full Stack Developer",
      "email": "alex.chen@example.com",
      "phone": "+1 (555) 123-4567",
      "address": "San Francisco, CA",
      "linkedin": "https://linkedin.com/in/alexchen",
      "github": "https://github.com/alexchen-dev",
      "summary": "Innovative and results-driven Senior Full Stack Developer with 8+ years of experience designing and building scalable web applications. Passionate about creating elegant architectural solutions, optimizing performance, and mentoring engineering teams. Proven track record of delivering high-impact projects from conception to deployment."
    },
    "experience": [
      {
        "title": "Lead Software Engineer",
        "company": "TechFlow Solutions",
        "startDate": "Jan 2021",
        "endDate": "Present",
        "description": "- Architected and launched a cloud-native SaaS platform reaching 100k+ active users within the first year.\n- Spearheaded the migration from a monolithic architecture to Node.js/Go microservices, reducing server response times by 40%.\n- Managed a team of 6 engineers, conducting code reviews, mentoring juniors, and establishing CI/CD pipelines."
      },
      {
        "title": "Full Stack Developer",
        "company": "Innovate Digital",
        "startDate": "Mar 2017",
        "endDate": "Dec 2020",
        "description": "- Developed responsive, accessible single-page applications using React and Redux.\n- Designed Restful APIs in Python (Django) handling over 10M requests daily.\n- Optimized complex SQL queries, decreasing database payload times by an average of 30%."
      }
    ],
    "education": [
      {
        "degree": "Master of Science in Computer Science",
        "school": "Stanford University",
        "startDate": "Sep 2015",
        "endDate": "Jun 2017"
      },
      {
        "degree": "Bachelor of Science in Software Engineering",
        "school": "University of California, Berkeley",
        "startDate": "Sep 2011",
        "endDate": "Jun 2015"
      }
    ],
    "projects": [
      {
        "name": "AI-Powered Portfolio Builder",
        "description": "Built a multi-tenant SaaS application that generates professional resumes from raw GitHub profiles using GPT-4 and React.",
        "startDate": "Oct 2022",
        "endDate": "Dec 2022",
        "link": "https://github.com/alexchen-dev/portfolify"
      }
    ],
    "skills": ["JavaScript (ES6+)", "TypeScript", "React & Next.js", "Node.js", "Python", "Go", "PostgreSQL", "AWS Architecture", "Docker & Kubernetes", "GraphQL"],
    "certifications": [
      { "name": "AWS Certified Solutions Architect – Professional", "issuer": "Amazon Web Services", "date": "2023" },
      { "name": "Certified Kubernetes Administrator (CKA)", "issuer": "Cloud Native Computing Foundation", "date": "2022" }
    ],
    "languages": [
      { "name": "English (Native)" },
      { "name": "Mandarin (Bilingual)" },
      { "name": "Spanish (Conversational)" }
    ],
    "hobbies": ["Landscape Photography", "Urban Sketching", "Chess", "Marathon Running"],
    "customFields": []
  }
};

async function generateThumbnails() {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    defaultViewport: {
      width: 1440,
      height: 1080
    }
  });

  const page = await browser.newPage();
  
  // Wait a moment
  await new Promise(r => setTimeout(r, 2000));
  
  for (const template of templatesToCapture) {
    console.log(`Processing ${template}...`);
    try {
      await page.goto('http://localhost:5173/cv-builder/edit', { waitUntil: 'networkidle0' });
      
      const storeState = {
        state: { ...dummyData, selectedTemplate: template },
        version: 0
      };

      await page.evaluate((stateStr) => {
        localStorage.setItem('cv-builder-store', stateStr);
      }, JSON.stringify(storeState));
      
      // Reload to apply the local storage change
      await page.reload({ waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 1000));
      
      // Reset zoom to 100% implicitly by targeting the CV element
      await page.evaluate(() => {
        const cvContainers = document.querySelectorAll('div[style*="210mm"]');
        if (cvContainers.length > 0) {
           cvContainers[0].style.transform = 'scale(1)';
           cvContainers[0].id = 'target-cv-container';
           // To get a good thumbnail, maybe slightly increase the height temporarily if needed, 
           // but 279mm is fine.
        }
        
        // Hide the floating action button and sidebars for clean screenshot if needed,
        // though targeting the container element directly avoids capturing them.
      });
      
      await new Promise(r => setTimeout(r, 500));
      
      const element = await page.$('#target-cv-container');
      if (element) {
        const outputPath = path.join(__dirname, '../public/thumbnails', `${template}.png`);
        await element.screenshot({ path: outputPath });
        console.log(`Saved screenshot to ${outputPath}`);
      } else {
        console.log(`Could not find CV container for ${template}`);
      }
      
    } catch (err) {
      console.error(`Error capturing ${template}:`, err);
    }
  }

  await browser.close();
  console.log('All done!');
  process.exit(0);
}

generateThumbnails().catch(console.error);
