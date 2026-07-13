import type { ContactLink, ResumeData } from "@/types/resume";

// The contact[] array is free-form { label, url } pairs. Most are public links
// (GitHub, LinkedIn, personal site, email), but some users stash a phone number
// or a WeChat / QQ id in here too. On public surfaces we drop only those private
// channels and keep the public links untouched.
//
// Matching is by label, because the live data shows private numbers are always
// labelled ("phone", "电话", "手机", "wechat", "微信", "微信号", "电话 / 微信") and
// never hidden behind an unrelated label. CJK terms match as substrings so
// combined / suffixed labels ("电话 / 微信", "微信号") are caught; Latin terms match
// as whole tokens so "tel"/"wx"/"qq" can't clip "hotel"/"twitter"/"aqqua".
const PRIVATE_LABEL_CJK = ["微信", "电话", "手机", "座机"];
const PRIVATE_LABEL_TOKENS = new Set([
  "wechat", "weixin", "wx", // WeChat
  "qq", // QQ
  "phone", "telephone", "tel", "mobile", "cell", // phone
]);
const LABEL_TOKEN_SPLIT = /[\s/,|·、&+()]+/;

// A url that is a tel: link or a bare phone number is a private channel no matter
// how it is labelled — belt-and-suspenders on top of the label match, for the
// rare row that mislabels a number as "Website" etc.
const PHONE_URL_RE = /^(tel:|\+?\d[\d\s().-]{6,}$)/i;

function isPrivateContact({ label, url }: ContactLink): boolean {
  const normalized = label.toLowerCase();
  if (PRIVATE_LABEL_CJK.some((term) => normalized.includes(term))) return true;
  const tokens = normalized.split(LABEL_TOKEN_SPLIT).filter(Boolean);
  if (tokens.some((token) => PRIVATE_LABEL_TOKENS.has(token))) return true;
  return PHONE_URL_RE.test(url);
}

// Public-facing projection of a resume. The stored row only ever reaches an
// unauthenticated visitor through this filter (see resolvePublicResume), which
// feeds every public surface: the HTML page, its JSON-LD, /:user.json and
// /:user.txt. Anything that should not be bulk-scrapable off cv.ha7ch.com is
// stripped here:
//   - personalInfo.phone   → removed (prime target for scam cold-calls)
//   - private contact[]    → WeChat / QQ / phone entries dropped
//   - personalInfo.birthday → removed (never rendered; an identity-fraud field)
// Email, location and public links (GitHub, personal site, …) stay public on
// purpose — that is the point of a shareable resume. The owner still sees the
// full record through the PAT-authenticated /api/v1 routes, the MCP tools and
// the dashboard, none of which pass through here.
export function redactResumeForPublic(resume: ResumeData): ResumeData {
  const personalInfo = { ...resume.personalInfo };
  delete personalInfo.phone;
  delete personalInfo.birthday;
  const contact = resume.contact.filter((entry) => !isPrivateContact(entry));
  return { ...resume, personalInfo, contact };
}
