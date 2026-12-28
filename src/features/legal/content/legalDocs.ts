import { CONTRIBUTING_URL, SOURCE_URL, SPONSOR_URL } from "../../../shared/seo/openSource";

export const SUPPORT_EMAIL = "upfler25@gmail.com";
export const LEGAL_UPDATED = "2026-12-29";
export const LEGAL_UPDATED_LABEL = "29 December 2026";

export type LegalBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "h3"; text: string };

export interface LegalSection {
  id: string;
  heading: string;
  blocks: LegalBlock[];
}

export type LegalDocKey = "privacy" | "terms" | "support";

export interface LegalDoc {
  key: LegalDocKey;
  path: string;
  heading: string;
  title: string;
  description: string;
  intro: string[];
  sections: LegalSection[];
}

const p = (text: string): LegalBlock => ({ kind: "p", text });
const list = (...items: string[]): LegalBlock => ({ kind: "list", items });
const h3 = (text: string): LegalBlock => ({ kind: "h3", text });

const EMAIL = `[${SUPPORT_EMAIL}](mailto:${SUPPORT_EMAIL})`;

export const PRIVACY: LegalDoc = {
  key: "privacy",
  path: "/privacy",
  heading: "Privacy Policy",
  title: "Privacy Policy | UpFler",
  description:
    "What UpFler collects, why, who it is shared with, what is public, how long it is kept and how to delete your account. No ads and no selling of your data.",
  intro: [
    "UpFler is a habit tracker with a social side: you track habits, tasks, goals and focus time, and you can share progress with other people. This policy explains, in plain words, what we collect to make that work and what we do with it.",
    "The short version: we collect what the app needs to run, we never sell your data, we show no ads, and you can delete your account from inside the app at any time.",
    "UpFler is run by an independent developer based in India. In this policy, \"UpFler\", \"we\" and \"us\" mean the UpFler service and the person who runs it.",
  ],
  sections: [
    {
      id: "what-we-collect",
      heading: "What we collect",
      blocks: [
        h3("Account details"),
        list(
          "Your email address and name, which we get from Google or Apple when you sign in.",
          "A sign-in identifier from Google or Apple, so we can recognise you next time. We never see or store your Google or Apple password.",
          "If you sign in with Apple and choose to hide your email, we only get Apple's private relay address.",
          "If your account uses a password, we store only a one-way hash of it, never the password itself.",
          "The username, bio, interests, country and social links you choose to add to your profile.",
          "If you turn on Near you: the city you pick, and that you confirmed you are 18 or over. We check your birth date and do not keep it. If you are under 18, we keep only the date you turn 18, so the feature stays off until then.",
          "Your timezone, so days and streaks line up with your local time, and your theme and accent colour preferences.",
        ),
        h3("Things you create in UpFler"),
        list(
          "Habits, habit logs, streaks, goals, tasks, custom trackers and notes on what you learned (learnings).",
          "Focus timer sessions: when they started, how long they ran and which habit they were for.",
          "Progress posts, reactions, bookmarks, and the people you follow and who follow you.",
          "Your pixel avatar, your pets, XP, levels and rewards you earn in the app.",
          "Reports you send us about other people or content, and the people you block.",
        ),
        h3("Usage and diagnostics"),
        list(
          "Product analytics: which screens and features are used, app opens, and events such as signing up or logging a habit. These are linked to your account ID and username once you are signed in.",
          "Session replay: recordings of how the app and website are used, so we can find confusing screens and bugs. In the iPhone and Android apps all text and images are masked in these recordings. On the web everything you type into a field is masked, and our analytics events leave out on-screen text and sign-in tokens.",
          "Crash and error reports, including the device type, operating system and app version.",
          "Basic server logs, such as IP address and the request made, which we use to keep the service secure, stop abuse and fix problems.",
        ),
        p("We do not collect your contacts, photos, device location, health data or advertising identifiers. UpFler does not use your camera or microphone."),
      ],
    },
    {
      id: "how-we-use-it",
      heading: "How we use it",
      blocks: [
        list(
          "To run UpFler: sign you in, save your habits and progress, calculate streaks, XP and levels, and sync between your iPhone, Android phone, Apple Watch and the web.",
          "To power the social features you choose to use, such as your profile, posts, follows and notifications.",
          "To keep UpFler safe: preventing spam and abuse, handling reports, and enforcing our Terms of Use.",
          "To understand what works and fix what doesn't, using the analytics, session replays and error reports described above.",
          "To reply when you contact us.",
        ),
        p("We do not use your data for advertising, we do not show ads, and we do not sell or rent your personal data to anyone."),
      ],
    },
    {
      id: "public-and-private",
      heading: "What is public and what is private",
      blocks: [
        p("Some parts of UpFler are meant to be seen by others. Please think about this before you share something."),
        list(
          "Your profile is public: your name, username, bio, avatar, level, interests, social links, and who you follow and who follows you can be seen by anyone, including people who are not signed in.",
          "Every habit, goal, task, learning and post has its own visibility setting. Public items can be seen by anyone, and appear on your public profile.",
          "Public profiles, public habits (with their streaks and activity), public learnings and public posts can be indexed by search engines such as Google, and may show up in search results.",
          "Friends-only items are visible only to you and people who follow you and whom you follow back.",
          "Private items are visible only to you. They are never shown on your profile and are not indexed by search engines.",
        ),
        p("Near you is off until you turn it on. While it is on, other people who have turned it on in your country can see your name, username, avatar, streak, public habits and whether you logged one today, and people in your city can tell you are in the same city. You can turn it off at any time. City names come from [GeoNames](https://www.geonames.org), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)."),
        p("Your email address is never shown on your profile or to other members."),
      ],
    },
    {
      id: "who-we-share-with",
      heading: "Who we share data with",
      blocks: [
        p("We only use a small number of services to run UpFler, and only share what each one needs:"),
        list(
          "Google, if you choose to sign in with Google. Google tells us your name, email address and account identifier.",
          "Apple, if you choose Sign in with Apple. Apple tells us your name (the first time), your email or private relay address, and an account identifier.",
          "PostHog, our analytics provider, which receives the usage events, session replays and error reports described above. PostHog processes this data in the United States.",
          "Cloudflare, which sits in front of our website and servers as a content delivery and security provider. All traffic, including your IP address, passes through it.",
          "Google Fonts, which serves the typefaces used on our website, so your browser requests them from Google.",
        ),
        p("Everything else, including your account and everything you create, is stored on servers we operate. We may also share information if the law requires it, or if it is needed to protect the safety of our users or the public."),
      ],
    },
    {
      id: "storage-and-security",
      heading: "How we keep it safe",
      blocks: [
        list(
          "All traffic between your devices and UpFler is encrypted with HTTPS.",
          "On iPhone and Apple Watch your sign-in tokens are kept in the device's secure Keychain, and on Android in storage encrypted by the Android Keystore. On the web they are kept in your browser's storage.",
          "Your Apple Watch gets its own sign-in from your paired iPhone and talks to our servers directly. It does not need your Google or Apple password.",
          "Our database is backed up every day. Backups are encrypted and kept for up to 14 days.",
        ),
        p("No system is perfectly secure, but we work hard to protect your data and will tell affected users if a breach puts their data at risk."),
      ],
    },
    {
      id: "retention-and-deletion",
      heading: "How long we keep it and deleting your account",
      blocks: [
        p("We keep your data for as long as you have an account. You can delete individual habits, posts, learnings and other items whenever you like."),
        p("You can delete your whole account at any time, right inside the app: on iPhone or Android go to You, then Settings, then Delete account. On the web, open You and choose Delete account."),
        p("When you delete your account we immediately and permanently delete:"),
        list(
          "Your account: your name, email address, username, bio, country, password hash and Google or Apple sign-in link. Your username becomes free for someone else to use.",
          "Everything you created: habits, habit logs and streaks, goals, tasks, trackers, learnings, focus sessions, posts, reactions, bookmarks, your avatar, pets, XP, rewards and notifications.",
          "Your social links, your follows and followers, the people you blocked and who blocked you, reports you sent, and reports other people sent about you or your posts.",
          "Your sign-in on every device, including your Apple Watch. If you signed in with Apple, we also tell Apple to revoke UpFler's access.",
        ),
        p("If you created a custom habit that was added to the public habit library, the habit itself stays in the library so other people who use it are not affected, but it is no longer linked to you in any way."),
        p("We also ask PostHog to delete the analytics data, session replays and error reports linked to your account. Copies in our encrypted backups expire and are overwritten within 14 days. Deletion can't be undone."),
      ],
    },
    {
      id: "your-rights",
      heading: "Your rights",
      blocks: [
        p("Wherever you live, you can ask us to:"),
        list(
          "Tell you what personal data we hold about you and give you a copy.",
          "Correct anything that is wrong. Most details you can edit yourself in your profile.",
          "Delete your data, either through Delete account in the app or by emailing us.",
          "Object to us using your data for analytics.",
        ),
        p(`Email ${EMAIL} from the address linked to your account and we will reply within 30 days. If you are not happy with our answer, you can also contact your local data protection authority.`),
      ],
    },
    {
      id: "children",
      heading: "Children",
      blocks: [
        p(`UpFler is not meant for children under 13, and you must be at least 13 to create an account. If you are under the age of majority where you live, please use UpFler with a parent's or guardian's permission. If you think a child under 13 has an account, email ${EMAIL} and we will delete it.`),
      ],
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      blocks: [
        p("If we change this policy we will update the date at the top of this page. If the change is significant, we will also let you know in the app before it takes effect."),
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      blocks: [
        p(`Questions about privacy, or anything in this policy? Email ${EMAIL}.`),
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  key: "terms",
  path: "/terms",
  heading: "Terms of Use",
  title: "Terms of Use | UpFler",
  description:
    "The rules for using UpFler: who can use it, your account, the content you share, zero tolerance for abuse, reporting and blocking, and our responsibilities.",
  intro: [
    "These terms are the agreement between you and UpFler when you use our iPhone app, Android app, Apple Watch app or website. We have tried to keep them short and readable.",
    `By creating an account or using UpFler you agree to these terms and to our [Privacy Policy](/privacy). If you don't agree, please don't use UpFler.`,
  ],
  sections: [
    {
      id: "who-can-use",
      heading: "Who can use UpFler",
      blocks: [
        list(
          "You must be at least 13 years old, and at least 18 to use Near you.",
          "If you are under the age of majority where you live, you need permission from a parent or guardian.",
          "You can't use UpFler if we have previously banned you, or if the law where you live doesn't allow it.",
        ),
      ],
    },
    {
      id: "your-account",
      heading: "Your account",
      blocks: [
        list(
          "You sign in with Google or Apple. Keep that account secure, because anyone with access to it can access UpFler as you.",
          "Use your real self: don't impersonate another person or brand, and don't pick a username meant to mislead or offend.",
          "One person, one account. Don't create accounts with bots or scripts, and don't sell or share your account.",
          `You are responsible for what happens on your account. If you think someone else has got into it, email ${EMAIL} straight away.`,
        ),
      ],
    },
    {
      id: "your-content",
      heading: "Your content",
      blocks: [
        p("Your habits, posts, learnings, profile and anything else you create in UpFler belong to you."),
        p("To run the service we need your permission to store it, show it to the people your visibility settings allow, and display it on your public profile and in search results when you make it public. So you give UpFler a worldwide, free, non-exclusive licence to host, copy, display and adapt (for example, resize or format) your content for the purpose of running and improving UpFler. This licence ends when you delete the content or your account, except for copies in backups that expire within 14 days."),
        p("Only post things you have the right to share, and remember that public content can be seen by anyone."),
      ],
    },
    {
      id: "community-rules",
      heading: "Community rules: zero tolerance",
      blocks: [
        p("UpFler is a place to build good habits and cheer each other on. We have zero tolerance for objectionable content and abusive users. You must not post, share or send anything that:"),
        list(
          "Harasses, bullies, threatens, intimidates or targets another person.",
          "Is hateful or discriminatory, or attacks people based on race, ethnicity, religion, caste, gender, sexual orientation, disability or any similar trait.",
          "Is sexually explicit or pornographic, or sexualises minors in any way.",
          "Shows or encourages violence, self-harm, suicide or eating disorders.",
          "Promotes illegal activity, dangerous goods or drugs.",
          "Is spam, scams, misleading advertising, malware or phishing.",
          "Shares someone else's private information without their permission.",
          "Infringes someone else's copyright, trademark or other rights.",
        ),
        p("You also must not try to break, overload, scrape or reverse engineer UpFler, get around blocks or bans, or access other people's accounts or data."),
      ],
    },
    {
      id: "reporting-and-blocking",
      heading: "Reporting and blocking",
      blocks: [
        list(
          "You can report any post or profile from inside the app. Reports are confidential: the person you report is not told who reported them.",
          "You can block any user. Once blocked, they can no longer see your content or interact with you, and their content is hidden from you.",
          "We review every report within 24 hours. If content breaks these terms we remove it, and we suspend or permanently ban the account that posted it.",
        ),
        p(`You can also report anything to ${EMAIL}. If you ever feel someone is in immediate danger, please contact your local emergency services first.`),
      ],
    },
    {
      id: "our-rights",
      heading: "What we may do",
      blocks: [
        p("To keep UpFler safe and working we may, at our discretion and without notice where needed:"),
        list(
          "Remove or hide any content that breaks these terms or that we believe puts people at risk.",
          "Limit, suspend or permanently ban accounts that break these terms.",
          "Change, add or remove features. UpFler is under active development and things will evolve.",
        ),
      ],
    },
    {
      id: "free-service",
      heading: "The service is free and provided as is",
      blocks: [
        p("UpFler is currently free to use. We work hard to keep it reliable, but we provide it \"as is\" and \"as available\", without warranties of any kind, express or implied, including fitness for a particular purpose. We don't promise that it will always be available, error-free or that data will never be lost, so please don't rely on UpFler as the only record of anything important."),
        p("UpFler is a tool for building habits. It is not medical, health, fitness or professional advice. Talk to a qualified professional before making decisions about your health."),
      ],
    },
    {
      id: "liability",
      heading: "Limits on our liability",
      blocks: [
        p("To the fullest extent the law allows, UpFler is not liable for any indirect, incidental, special or consequential damages, or for any loss of data, profits or goodwill, arising from your use of UpFler. Because UpFler is free, our total liability for any claim relating to the service is limited to INR 1,000 (or the equivalent in your currency)."),
        p("We are not responsible for content posted by other members, although we will act on it as described above. Nothing in these terms limits any rights you have under consumer protection laws that cannot be excluded."),
      ],
    },
    {
      id: "ending",
      heading: "Ending your use of UpFler",
      blocks: [
        p("You can stop using UpFler and delete your account at any time from inside the app (You, then Settings, then Delete account on iPhone or Android, or You, then Delete account on the web). What happens to your data is explained in our [Privacy Policy](/privacy)."),
        p("We may suspend or close your account if you break these terms, if we are required to by law, or if we stop running UpFler. If we ever shut UpFler down, we will give you reasonable notice in advance when we can."),
      ],
    },
    {
      id: "apple",
      heading: "If you use UpFler on iPhone or Apple Watch",
      blocks: [
        p("These terms are between you and UpFler, not Apple. Apple is not responsible for the app or its content, has no obligation to provide support for it, and is not responsible for any claims about it. Apple and its subsidiaries are third-party beneficiaries of these terms and may enforce them against you. Your use of the app must also follow the App Store's own terms."),
      ],
    },
    {
      id: "android",
      heading: "If you use UpFler on Android",
      blocks: [
        p("These terms are between you and UpFler, not Google. Your use of the Android app must also follow the Google Play Terms of Service."),
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      blocks: [
        p("We may update these terms as UpFler grows. We will change the date at the top of this page, and for significant changes we will tell you in the app before they take effect. If you keep using UpFler after that, you accept the new terms."),
      ],
    },
    {
      id: "law",
      heading: "Governing law",
      blocks: [
        p("These terms are governed by the laws of India. Any dispute will be handled by the courts of India, unless the consumer laws of the country where you live give you the right to bring a claim in your local courts."),
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      blocks: [p(`Questions about these terms? Email ${EMAIL}.`)],
    },
  ],
};

export const SUPPORT: LegalDoc = {
  key: "support",
  path: "/support",
  heading: "Support",
  title: "Support | UpFler",
  description:
    "Get help with UpFler: contact us, sign in with Google or Apple, set up the Apple Watch app, report or block someone, delete your account, contribute or sponsor.",
  intro: [],
  sections: [
    {
      id: "contact",
      heading: "Contact us",
      blocks: [
        p(`Email ${EMAIL}. We usually reply within 1 to 2 business days, often sooner.`),
        p("To help us help you faster, tell us which device you are using (iPhone, Android, Apple Watch or web), the app version if you know it, your UpFler username, and what happened. A screenshot helps a lot."),
        p(`To report harmful content or an abusive user, use Report in the app, or email ${EMAIL} with the link to the post or profile. We review every report within 24 hours.`),
      ],
    },
    {
      id: "faq",
      heading: "Frequently asked questions",
      blocks: [
        h3("How do I sign in?"),
        p("Tap Continue with Google or Sign in with Apple. Your first sign-in creates your account."),
        h3("I can't sign in. What should I try?"),
        list(
          "Check that you are choosing the same Google or Apple account you signed up with.",
          "Make sure you are connected to the internet, then close and reopen the app.",
          "Update to the latest version from the App Store.",
          `Still stuck? Email ${EMAIL} with the email address of the account you are trying to use.`,
        ),
        h3("How do I set up the Apple Watch app?"),
        list(
          "Install the app on your iPhone and sign in.",
          "On your iPhone, open the Watch app, find UpFler under Available Apps and tap Install. It may also install automatically.",
          "Open the app on your Apple Watch while it is also open on your iPhone nearby. The watch signs in on its own, with nothing to type.",
          "To see your streak on your watch face, touch and hold the watch face, tap Edit, and add the complication.",
        ),
        p("If the watch keeps showing \"Waiting for iPhone\", make sure both devices are unlocked and Bluetooth is on, then open the app on your iPhone again."),
        h3("Who can see my habits and posts?"),
        p("You choose for each habit, goal, task, learning and post: Public (anyone, including search engines), Friends (people you follow who follow you back) or Private (only you). Your profile itself is always public. Read more in our [Privacy Policy](/privacy#public-and-private)."),
        h3("How do I report or block someone?"),
        p("Open the post or profile, tap the more options menu, and choose Report or Block. Blocked users can no longer see your content or interact with you. Reports are confidential and reviewed within 24 hours, and content that breaks our [Terms of Use](/terms) is removed."),
        h3("How do I delete my account?"),
        p("On iPhone or Android go to You, then Settings, then Delete account. On the web, open You and choose Delete account. You may be asked to sign in again to confirm. This permanently deletes your account and everything in it, including your habits, logs, posts, focus sessions and pets. It can't be undone."),
        h3("Do you sell my data or show ads?"),
        p("No. There are no ads and we never sell your data. See our [Privacy Policy](/privacy) for exactly what we collect and why."),
        h3("Is it free?"),
        p("Yes, on iPhone, Android, Apple Watch and the web."),
      ],
    },
    {
      id: "open-source",
      heading: "Open source and sponsoring",
      blocks: [
        p(`UpFler is open source under the AGPL-3.0 license. The website, backend, iPhone, Android and Apple Watch apps are all on [GitHub](${SOURCE_URL}).`),
        p(`Found a bug or have an idea? Open an issue or a pull request. The [contributing guide](${CONTRIBUTING_URL}) explains how to run it locally.`),
        p(`One independent developer builds and runs it all. If it helps you, you can support its development on [GitHub Sponsors](${SPONSOR_URL}).`),
        p("Please report security issues privately by email, not in a public issue."),
      ],
    },
  ],
};

export const LEGAL_DOCS: Record<LegalDocKey, LegalDoc> = {
  privacy: PRIVACY,
  terms: TERMS,
  support: SUPPORT,
};

export const LEGAL_DOC_LIST: LegalDoc[] = [PRIVACY, TERMS, SUPPORT];

export type InlinePart = { text: string; href?: string };

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

export function inlineParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index) });
    parts.push({ text: match[1], href: match[2] });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
