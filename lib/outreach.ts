import type { AuditFinding, SeoReport } from "@/lib/types";

export interface OutreachDraftField {
  subject: string;
  body: string;
  cta: string;
}

export interface OutreachDrafts {
  email: OutreachDraftField;
  linkedin: { message: string; cta: string };
  followUps: Array<OutreachDraftField & { timing: string }>;
}

const severityOrder: Record<AuditFinding["severity"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function rankOutreachFindings(findings: AuditFinding[]): AuditFinding[] {
  return [...findings].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

function findingReference(finding: AuditFinding): string {
  const url = finding.affectedUrls[0];
  const location = url ? ` on ${url}` : "";
  const evidence = finding.evidence ? ` The audit recorded: ${finding.evidence}` : "";
  return `${finding.title}${location}.${evidence}`;
}

export function createOutreachDrafts(report: SeoReport): OutreachDrafts {
  const findings = rankOutreachFindings(report.findings);
  const leadFinding = findings[0];
  if (!leadFinding) throw new Error("This report has no audit findings to personalize outreach.");
  const secondFinding = findings[1];
  const reference = findingReference(leadFinding);
  const recommendation = leadFinding.recommendation
    ? ` One possible next step is ${leadFinding.recommendation.charAt(0).toLowerCase()}${leadFinding.recommendation.slice(1)}`
    : "";
  const company = report.companyName;
  const website = report.website;
  const cta = "Would a brief 15-minute review be useful? If so, what time works for you?";
  const secondReference = secondFinding ? findingReference(secondFinding) : reference;

  return {
    email: {
      subject: `A website SEO note for ${company}`,
      body: `Hi ${company} team,\n\nI reviewed the publicly accessible pages at ${website} and noticed an SEO issue worth flagging: ${reference}${recommendation}.\n\nI work with businesses on practical SEO improvements and can walk you through what the audit found.`,
      cta,
    },
    linkedin: {
      message: `Hi ${company} team — I reviewed ${website} and spotted ${leadFinding.title}${leadFinding.affectedUrls[0] ? ` on ${leadFinding.affectedUrls[0]}` : ""}.`,
      cta: "Would it be helpful if I shared a short explanation of the finding and a possible next step?",
    },
    followUps: [
      {
        timing: "3 days later",
        subject: `Following up: ${company}'s ${leadFinding.title.toLowerCase()}`,
        body: `Hi ${company} team,\n\nFollowing up on the audit note I shared about ${reference}\n\nThe report also flagged: ${secondReference}`,
        cta: "Would you be open to a short call to review these findings?",
      },
      {
        timing: "7 days later",
        subject: `A practical next step for ${company}'s website`,
        body: `Hi ${company} team,\n\nI wanted to make the earlier note actionable. The audit recommendation for ${leadFinding.title.toLowerCase()} is: ${leadFinding.recommendation || "review the affected page and confirm whether the issue is expected"}.\n\nThis is based on the pages reviewed in the SEO audit, not a projection of rankings or traffic.`,
        cta: "Would you like me to send a concise outline of the recommended work?",
      },
      {
        timing: "14 days later",
        subject: `Should I close the loop on ${company}'s SEO note?`,
        body: `Hi ${company} team,\n\nOne last follow-up on the SEO finding for ${company}: ${reference}\n\nNo problem if this is not a priority right now.`,
        cta: "Would you like to discuss it, or should I close the loop for now?",
      },
    ],
  };
}
