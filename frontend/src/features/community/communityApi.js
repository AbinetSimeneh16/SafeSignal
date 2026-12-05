/**
 * Community API with demo fallback.
 * Everyone posts under an anonymous nickname. Posts with phone numbers or
 * @handles are blocked on the client (and must be on the server) so nobody
 * gets named and shamed; suspicious accounts belong in Account Watch.
 * Expected backend shapes: docs/api-contract.md.
 */
import { apiRequest } from "../../services/api";
import { withDemoFallback } from "../../services/demoFallback";
import { analyzeMessage } from "../accountWatch/analyzer";

export const TOPICS = ["SUPPORT", "SAFETY_TIPS", "SCAM_ALERTS", "QUESTIONS"];
export const REPORT_REASONS = ["HARASSMENT", "PERSONAL_INFO", "SPAM", "HARMFUL", "OTHER"];
export const MAX_POST_LENGTH = 1000;

// ---------------------------------------------------------------- nickname

const NICKNAME_KEY = "safesignal_nickname";
const ADJECTIVES = ["Brave", "Calm", "Kind", "Bright", "Gentle", "Strong", "Quiet", "Hopeful", "Wise", "Steady"];
const NATURE = ["Dove", "Lily", "River", "Star", "Coffee", "Meskel", "Acacia", "Sunrise", "Lake", "Breeze"];

export function generateNickname() {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  return `${pick(ADJECTIVES)} ${pick(NATURE)} ${Math.floor(10 + Math.random() * 90)}`;
}

export function getNickname() {
  try {
    let name = localStorage.getItem(NICKNAME_KEY);
    if (!name) {
      name = generateNickname();
      localStorage.setItem(NICKNAME_KEY, name);
    }
    return name;
  } catch {
    return generateNickname();
  }
}

export function setNickname(name) {
  try {
    localStorage.setItem(NICKNAME_KEY, name);
  } catch {
    // Ignore storage errors.
  }
}

// ---------------------------------------------------------------- personal info check

const PHONE_PATTERN = /(?:\+?251|\b0)[\s-]?[79]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b|\b\d{9,}\b/;
const HANDLE_PATTERN = /(^|\s)@[A-Za-z0-9_.]{3,}/;

/** True when the on-device checker finds insults/slurs, so we suggest rephrasing before posting. */
export function looksHurtful(text) {
  return analyzeMessage(text).categories.includes("HARASSMENT");
}

/** Returns a translation key when the text seems to include someone's contact details. */
export function findPersonalInfo(text) {
  if (PHONE_PATTERN.test(text)) return "community.form.errorPhone";
  if (HANDLE_PATTERN.test(text)) return "community.form.errorHandle";
  return null;
}

// ---------------------------------------------------------------- demo store

const DEMO_KEY = "safesignal_community_demo";

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function seedPosts() {
  return [
    {
      id: "seed-1",
      topic: "SCAM_ALERTS",
      nickname: "Steady Acacia 41",
      body: "Warning: there's a fake job offer going around on Telegram for \"hotel receptionist in Dubai\". They ask for a 2,000 birr registration fee. I checked the account on Account Watch and others had reported it too.",
      content_warning: false,
      created_at: hoursAgo(3),
      support_count: 24,
      comments: [
        { id: "c1", nickname: "Kind River 18", body: "Thank you! My cousin almost paid this.", created_at: hoursAgo(2) },
      ],
    },
    {
      id: "seed-2",
      topic: "SUPPORT",
      nickname: "Quiet Lily 73",
      body: "Someone from my old school keeps sending me messages threatening to share a photo. I blocked them but they made a new account. I feel scared to tell my family.",
      content_warning: true,
      created_at: hoursAgo(6),
      support_count: 41,
      comments: [
        { id: "c2", nickname: "Wise Dove 55", body: "You are not alone and it's not your fault. Save screenshots before blocking, and the evidence report on the Incidents page helped me when I went to the police.", created_at: hoursAgo(5) },
        { id: "c3", nickname: "Gentle Star 12", body: "Telling one person you trust made it easier for me. Sending you strength. 💜", created_at: hoursAgo(4) },
      ],
    },
    {
      id: "seed-3",
      topic: "SAFETY_TIPS",
      nickname: "Bright Sunrise 29",
      body: "Tip: when meeting someone from online for the first time, I set a 1-hour check-in on SafeSignal and choose a café with lots of people around. It makes me feel much calmer.",
      content_warning: false,
      created_at: hoursAgo(20),
      support_count: 33,
      comments: [],
    },
    {
      id: "seed-4",
      topic: "QUESTIONS",
      nickname: "Hopeful Lake 64",
      body: "Has anyone reported online harassment to the police in Addis? What did you bring with you?",
      content_warning: false,
      created_at: hoursAgo(30),
      support_count: 9,
      comments: [
        { id: "c4", nickname: "Strong Breeze 37", body: "I brought printed screenshots with dates and the account names. Having everything in one document helped a lot.", created_at: hoursAgo(26) },
      ],
    },
  ];
}

function loadDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
    if (saved?.posts) return saved;
  } catch {
    // fall through to the seed data
  }
  return { posts: seedPosts(), supported: [], hidden: [] };
}

function saveDemo(data) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors.
  }
}

function newId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function demoView(data, topic) {
  return data.posts
    .filter((post) => !data.hidden.includes(post.id))
    .filter((post) => !topic || post.topic === topic)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((post) => ({ ...post, comment_count: post.comments.length, supported_by_me: data.supported.includes(post.id) }));
}

// ---------------------------------------------------------------- public functions

export function listPosts(topic) {
  const query = topic ? `?topic=${topic}` : "";
  return withDemoFallback(
    async () => {
      const data = await apiRequest(`/community/posts/${query}`);
      return { posts: data.results ?? data };
    },
    async () => ({ posts: demoView(loadDemo(), topic) })
  );
}

export function createPost(post) {
  return withDemoFallback(
    async () => ({ post: await apiRequest("/community/posts/", { method: "POST", body: JSON.stringify(post) }) }),
    async () => {
      // Demo version of the server rule: posts with slurs wait for a moderator.
      if (looksHurtful(post.body)) return { post: { ...post, held: true } };
      const data = loadDemo();
      const created = { id: newId(), created_at: new Date().toISOString(), support_count: 0, comments: [], ...post };
      data.posts.push(created);
      saveDemo(data);
      return { post: created };
    }
  );
}

export function listComments(postId) {
  return withDemoFallback(
    async () => {
      const data = await apiRequest(`/community/posts/${postId}/comments/`);
      return { comments: data.results ?? data };
    },
    async () => ({ comments: loadDemo().posts.find((post) => post.id === postId)?.comments ?? [] })
  );
}

export function addComment(postId, comment) {
  return withDemoFallback(
    async () => ({
      comment: await apiRequest(`/community/posts/${postId}/comments/`, { method: "POST", body: JSON.stringify(comment) }),
    }),
    async () => {
      if (looksHurtful(comment.body)) return { comment: { ...comment, held: true } };
      const data = loadDemo();
      const post = data.posts.find((item) => item.id === postId);
      const created = { id: newId(), created_at: new Date().toISOString(), ...comment };
      post?.comments.push(created);
      saveDemo(data);
      return { comment: created };
    }
  );
}

/** Toggle "I support you" on a post. */
export function toggleSupport(postId) {
  return withDemoFallback(
    async () => apiRequest(`/community/posts/${postId}/support/`, { method: "POST" }),
    async () => {
      const data = loadDemo();
      const post = data.posts.find((item) => item.id === postId);
      const already = data.supported.includes(postId);
      data.supported = already ? data.supported.filter((id) => id !== postId) : [...data.supported, postId];
      if (post) post.support_count += already ? -1 : 1;
      saveDemo(data);
      return { support_count: post?.support_count ?? 0, supported_by_me: !already };
    }
  );
}

/** Flag a post or comment for moderators. The post is hidden for the person who reported it. */
export function reportContent(targetType, targetId, reason) {
  return withDemoFallback(
    async () =>
      apiRequest("/community/moderation-reports/", {
        method: "POST",
        body: JSON.stringify({ target_type: targetType, target_id: targetId, reason }),
      }),
    async () => {
      const data = loadDemo();
      if (targetType === "POST") data.hidden.push(targetId);
      saveDemo(data);
      return {};
    }
  );
}
