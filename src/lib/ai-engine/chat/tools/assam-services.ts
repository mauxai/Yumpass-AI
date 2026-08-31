import { z } from "zod";
import { tool } from "ai";

interface AssamServiceRecord {
  title: string;
  department: string;
  portal: string;
  portalUrl: string;
  eligibility: string;
  documentsRequired: string[];
  timeline: string;
  fee: string;
}

const ASSAM_SERVICES_DATABASE: Record<string, AssamServiceRecord> = {
  caste_certificate: {
    title: "Issuance of Caste Certificate (SC/ST/OBC/MOBC)",
    department: "Department of Social Justice & Empowerment, Assam",
    portal: "Sewa Setu Assam",
    portalUrl: "https://sewasetu.assam.gov.in",
    eligibility: "Permanent residents of Assam belonging to notified SC/ST/OBC/MOBC communities.",
    documentsRequired: [
      "Proof of Date of Birth (Birth Certificate or Admit Card of HSLC)",
      "Proof of Residence (PRC / Voter ID / Ration Card / Electricity Bill)",
      "Caste Certificate of father or paternal relatives",
      "Recommendation from authorized caste organization / Gaonburah / Ward Member",
      "Passport size photograph",
    ],
    timeline: "15 to 30 working days",
    fee: "₹30 government user charge",
  },
  prc: {
    title: "Permanent Resident Certificate (PRC) for Higher Education / Jobs",
    department: "Revenue & Disaster Management Department",
    portal: "Sewa Setu Assam",
    portalUrl: "https://sewasetu.assam.gov.in",
    eligibility: "Citizens residing in Assam continuously for a minimum period (or whose ancestors resided in Assam).",
    documentsRequired: [
      "Extract of Land Record (Jamabandi) or House Tax receipt",
      "HSLC Admit Card / Pass Certificate for DOB proof",
      "Voter ID / NRC extract / Father's PRC or Land documents",
      "Passport size photograph",
    ],
    timeline: "14 working days",
    fee: "₹30 to ₹50 portal fee",
  },
  income_certificate: {
    title: "Issuance of Income & Non-Creamy Layer (NCL) Certificate",
    department: "Revenue & Disaster Management Department",
    portal: "Sewa Setu Assam",
    portalUrl: "https://sewasetu.assam.gov.in",
    eligibility: "All citizens seeking income validation for educational subsidies, fee concessions, or government reservations.",
    documentsRequired: [
      "Salary slip / Form 16 / IT Return (for salaried)",
      "Circle Officer / Gaonburah income verification report (for farmers/self-employed)",
      "Identity and Address Proof",
    ],
    timeline: "10 working days",
    fee: "₹30",
  },
  mutation: {
    title: "Land Mutation & Name Registration (Mission Basundhara / Dharitree)",
    department: "Revenue & Disaster Management Department",
    portal: "Mission Basundhara (basundhara.assam.gov.in)",
    portalUrl: "https://basundhara.assam.gov.in",
    eligibility: "Land owners, legal heirs, or buyers seeking ownership transfer in Dag / Patta records.",
    documentsRequired: [
      "Registered Sale Deed / Gift Deed / Will",
      "Legal Heir Certificate (in case of inheritance / Field Mutation)",
      "Up-to-date Land Revenue (Khajana) receipt",
      "Copy of existing Jamabandi",
    ],
    timeline: "30 to 45 working days",
    fee: "As per prescribed stamp duty & mutation fees",
  },
  orunodoi: {
    title: "Orunodoi 2.0 Direct Benefit Transfer",
    department: "Finance Department, Govt. of Assam",
    portal: "Orunodoi Portal",
    portalUrl: "https://finance.assam.gov.in",
    eligibility: "Nominated female head of economically underprivileged families resident in Assam with annual income below ₹2 Lakh.",
    documentsRequired: [
      "Ration Card (NFSA)",
      "Aadhaar Card linked Bank Account details",
      "Income proof / BPL confirmation",
    ],
    timeline: "Enrolment through District Level Monitoring Committees",
    fee: "Free of cost (DBT ₹1,250/month direct credit)",
  },
  pragyan_bharati: {
    title: "Pragyan Bharati Scheme (Free Admission & Scooty for Merit)",
    department: "Higher Education Department, Assam",
    portal: "Directorate of Higher Education Assam",
    portalUrl: "https://dhe-operations.assam.gov.in",
    eligibility: "Assam domicile students securing required marks in HSLC/HS examinations with family income under ₹2 Lakh for free admission.",
    documentsRequired: [
      "HS/HSLC Marksheet and Admit Card",
      "Income Certificate from Circle Officer",
      "Tree sapling planting proof photograph (for college admission waiver)",
      "Bank Passbook copy",
    ],
    timeline: "During academic session admission cycles",
    fee: "Free of cost",
  },
  employment_exchange: {
    title: "Aadhaar-based e-Employment Exchange Registration",
    department: "Skill, Employment & Entrepreneurship Department",
    portal: "Sewa Setu Assam",
    portalUrl: "https://sewasetu.assam.gov.in",
    eligibility: "Unemployed youth / job seekers residing in Assam above 14 years of age.",
    documentsRequired: [
      "Aadhaar Card",
      "Educational qualification certificates & mark sheets",
      "Age proof",
      "Caste / PwD certificate (if applicable)",
    ],
    timeline: "Instant / Real-time e-Card generation",
    fee: "Free",
  },
};

import { queryAssamKnowledge } from "@/lib/rag/retriever";

const assamServicesSchema = z.object({
  serviceKey: z
    .string()
    .describe(
      "Topic, question, scheme name, or service keyword to look up (e.g. 'orunodoi 3.0', 'caste certificate', 'jamabandi mutation', 'nijut moina', 'prc', 'land conversion')",
    ),
  category: z
    .enum(["gov_services", "schemes", "tourism", "education", "business", "agriculture", "culture"])
    .optional()
    .describe("Optional category to narrow down the knowledge base lookup"),
});

export const assamServicesTool = tool({
  description:
    "Look up verified Assam Government service guidelines, flagship schemes, Sewa Setu application steps, required documents, eligibility, fees, and official portal links.",
  inputSchema: assamServicesSchema,
  execute: async ({ serviceKey, category }: { serviceKey: string; category?: string }) => {
    // 1. Primary: Try Pinecone RAG Vector Retrieval
    try {
      const ragResult = await queryAssamKnowledge(serviceKey, { category, topK: 4, minScore: 0.5 });
      if (ragResult.hasMatches && ragResult.contextText) {
        return {
          found: true,
          source: "rag_vector_db",
          context: ragResult.contextText,
          citations: ragResult.citations.map((c) => ({
            title: `${c.title}${c.section ? ` - ${c.section}` : ""}${c.sourceName ? ` (${c.sourceName})` : ""}`,
            url: c.sourceUrl || "https://sewasetu.assam.gov.in",
          })),
        };
      }
    } catch (ragErr) {
      console.warn("[assamServicesTool] RAG lookup error, falling back to static database:", ragErr);
    }

    // 2. Secondary: Fallback to static in-memory database
    const normalized = serviceKey.toLowerCase().replace(/[^a-z_]/g, "_");
    
    // Direct match
    if (ASSAM_SERVICES_DATABASE[normalized]) {
      const record = ASSAM_SERVICES_DATABASE[normalized];
      return {
        found: true,
        source: "static_db",
        service: record,
        citations: [{ title: `${record.title} - ${record.portal}`, url: record.portalUrl }],
      };
    }

    // Fuzzy search through database
    const matches = Object.entries(ASSAM_SERVICES_DATABASE).filter(([key, val]) => {
      return (
        key.includes(normalized) ||
        val.title.toLowerCase().includes(serviceKey.toLowerCase()) ||
        val.department.toLowerCase().includes(serviceKey.toLowerCase())
      );
    });

    if (matches.length > 0) {
      const best = matches[0][1];
      return {
        found: true,
        source: "static_db",
        service: best,
        citations: [{ title: `${best.title} - ${best.portal}`, url: best.portalUrl }],
      };
    }

    return {
      found: false,
      message: `No specific indexed document for "${serviceKey}". Recommended to refer to official Sewa Setu or Mission Basundhara portal.`,
      citations: [
        { title: "Sewa Setu Assam Portal", url: "https://sewasetu.assam.gov.in" },
        { title: "Mission Basundhara Assam", url: "https://basundhara.assam.gov.in" },
      ],
    };
  },
});

