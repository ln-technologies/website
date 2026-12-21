// Other agents LN builds, listed on /services. Moved from the old Software engineering practice
// screen (components/SoftwareEngineeringPractice.tsx) when /about was redesigned.

export type Agent = {
  name: string;
  description: string;
  tags: string[];
};

export type AgentCategory = {
  label: string;
  agents: Agent[];
};

export const AGENT_CATEGORIES: AgentCategory[] = [
  {
    label: "Workflow",
    agents: [
      {
        name: "Lead-to-Deal Pipeline",
        description:
          "Searches Apollo for ICP-matched leads, deduplicates against HubSpot, creates CRM objects, notifies via Slack, and sends a Calendly booking link.",
        tags: ["Apollo", "HubSpot", "Slack", "Calendly"],
      },
      {
        name: "Proposal Builder",
        description:
          "Auto-fills client proposals from HubSpot/Notion templates, pulls portfolio items, saves drafts to Google Drive, and tracks which templates convert best.",
        tags: ["HubSpot", "Notion", "Google Drive"],
      },
      {
        name: "Form Autocomplete",
        description:
          "AI-powered form filling with tabbed UI and a chat interface — submit accurate forms in seconds.",
        tags: ["Automation", "Forms"],
      },
    ],
  },
  {
    label: "Customer Support",
    agents: [
      {
        name: "WhatsApp Business Responder",
        description:
          "Matches inbound messages against your knowledge base, replies accurately, and escalates what it can't handle — with full conversation logging.",
        tags: ["WhatsApp", "Automation"],
      },
      {
        name: "Refund & Cancellation Agent",
        description:
          "Verifies the customer in Stripe, explains your refund policy, processes approved refunds or cancellations, and logs the outcome in Intercom.",
        tags: ["Stripe", "Intercom"],
      },
    ],
  },
  {
    label: "DevOps",
    agents: [
      {
        name: "Security Auditor",
        description:
          "Comprehensive security audits and compliance assessments against SOC 2, ISO 27001, HIPAA, PCI DSS, GDPR, and NIST — with prioritised findings and remediation roadmaps.",
        tags: ["Security", "Compliance"],
      },
      {
        name: "PR Reviewer",
        description:
          "Structured code review on every pull request — correctness, security, and convention issues posted as inline comments automatically.",
        tags: ["GitHub", "DevOps"],
      },
    ],
  },
];
