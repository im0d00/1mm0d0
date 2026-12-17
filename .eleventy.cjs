const eleventy = require("@11ty/eleventy");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const markdownItPrism = require("markdown-it-prism");
const { DateTime } = require("luxon");

module.exports = function(eleventyConfig) {
  // Server options
  eleventyConfig.setServerOptions({
    host: "0.0.0.0",
    port: 3000
  });

  // Pass through copy for static assets
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  eleventyConfig.addPassthroughCopy("src/CNAME");
  eleventyConfig.addPassthroughCopy("src/sw.js");
  eleventyConfig.addPassthroughCopy("src/humans.txt");
  eleventyConfig.addPassthroughCopy("src/.well-known");
  eleventyConfig.addPassthroughCopy("src/.nojekyll");

  // Markdown configuration
  let markdownLibrary = markdownIt({
    html: true,
    breaks: true,
    linkify: true
  })
  .use(markdownItAnchor, {
    permalink: markdownItAnchor.permalink.ariaHidden({
      placement: "after",
      class: "direct-link",
      symbol: "#"
    }),
    level: [1,2,3,4],
    slugify: eleventyConfig.getFilter("slugify")
  })
  .use(markdownItPrism, {
    defaultLanguage: "text"
  });
  eleventyConfig.setLibrary("md", markdownLibrary);

  // Filters
  eleventyConfig.addFilter("markdown", (content) => {
    if (!content) return "";
    return markdownLibrary.render(content);
  });

  function stripMarkdownAndHtml(text) {
    if (!text) return "";
    return String(text)
      .replace(/^---[\s\S]*?---\s*/, "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/https?:\/\/\S+/gi, " ")
      .replace(/[#>*_`~|\[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  eleventyConfig.addFilter("calcReadingTime", (content, overrideTime) => {
    if (overrideTime && Number(overrideTime) > 0) return Number(overrideTime);
    if (!content) return 5;
    const cleaned = String(content)
      .replace(/^---[\s\S]*?---\s*/, "")
      .replace(/<[^>]*>/g, " ");
    const words = cleaned.split(/\s+/).filter(Boolean).length;
    const mins = Math.ceil(words / 200);
    return mins > 0 ? mins : 1;
  });

  eleventyConfig.addFilter("postReadingTime", (post) => {
    if (!post) return 5;
    const data = post.data || {};
    if (data.readingTime && Number(data.readingTime) > 0) return Number(data.readingTime);
    const source = post.rawInput || "";
    if (!source) return 5;
    const cleaned = String(source)
      .replace(/^---[\s\S]*?---\s*/, "")
      .replace(/<[^>]*>/g, " ");
    const words = cleaned.split(/\s+/).filter(Boolean).length;
    const mins = Math.ceil(words / 200);
    return mins > 0 ? mins : 1;
  });

  eleventyConfig.addFilter("postSearchText", (post, maxLen = 1500) => {
    if (!post) return "";
    const raw = post.rawInput || "";
    if (!raw) return "";
    const text = stripMarkdownAndHtml(raw).toLowerCase();
    return text.slice(0, Number(maxLen) || 1500);
  });

  eleventyConfig.addFilter("postYear", (dateObj) => {
    if (!dateObj) return String(DateTime.now().year);
    if (dateObj instanceof Date) return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("yyyy");
    if (typeof dateObj === "string") {
      const dt = DateTime.fromISO(dateObj, { zone: "utc" });
      if (dt.isValid) return dt.toFormat("yyyy");
      const d = new Date(dateObj);
      if (!isNaN(d.getTime())) return DateTime.fromJSDate(d, { zone: "utc" }).toFormat("yyyy");
    }
    return String(DateTime.now().year);
  });

  eleventyConfig.addFilter("resolveRelatedItems", (refs, collection, kind = "item") => {
    if (!refs || !Array.isArray(refs) || refs.length === 0) return [];
    const items = Array.isArray(collection) ? collection : [];
    const results = [];
    const seen = new Set();

    refs.forEach((rawRef) => {
      if (!rawRef) return;
      const refStr = typeof rawRef === "string" ? rawRef.trim() : String(rawRef.slug || rawRef.url || rawRef.title || rawRef.name || "").trim();
      if (!refStr) return;
      const normRef = refStr.toLowerCase().replace(/^https?:\/\/[^/]+/, "").replace(/^\/+|\/+$/g, "");

      if (kind === "skill") {
        const match = items.find((cat) => {
          const name = String((cat && cat.category_name) || "").toLowerCase();
          return name === normRef || name.includes(normRef) || normRef.includes(name);
        });
        if (match && !seen.has(match.category_name)) {
          seen.add(match.category_name);
          results.push({
            title: match.category_name,
            url: "/#skills",
            meta: (match.tools || []).slice(0, 3).join(", ") || "Technical Skill Domain",
            icon: match.icon || "fa-solid fa-layer-group"
          });
        }
        return;
      }

      const matched = items.find((entry) => {
        if (!entry || !entry.url) return false;
        const entryUrl = String(entry.url).toLowerCase().replace(/^\/+|\/+$/g, "");
        const slug = String(entry.fileSlug || (entry.data && entry.data.slug) || "").toLowerCase();
        const title = String((entry.data && (entry.data.title || entry.data.name)) || "").toLowerCase();
        return entryUrl === normRef || slug === normRef || entryUrl.endsWith("/" + normRef) || title === normRef;
      });

      if (matched && !seen.has(matched.url)) {
        seen.add(matched.url);
        const d = matched.data || {};
        results.push({
          title: d.title || d.name || matched.fileSlug,
          url: matched.url,
          meta: d.category || (Array.isArray(d.categories) ? d.categories[0] : "") || d.platform || "",
          status: d.status || ""
        });
      }
    });

    return results;
  });

  eleventyConfig.addFilter("readableDate", dateObj => {
    if (!dateObj) return DateTime.now().toFormat("dd LLL yyyy");
    if (dateObj instanceof Date) return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat("dd LLL yyyy");
    if (typeof dateObj === "string") {
      const dt = DateTime.fromISO(dateObj, {zone: 'utc'});
      if (dt.isValid) return dt.toFormat("dd LLL yyyy");
      const d = new Date(dateObj);
      if (!isNaN(d.getTime())) return DateTime.fromJSDate(d, {zone: 'utc'}).toFormat("dd LLL yyyy");
    }
    return DateTime.now().toFormat("dd LLL yyyy");
  });

  eleventyConfig.addFilter("htmlDateString", (dateObj) => {
    if (!dateObj) return DateTime.now().toFormat('yyyy-LL-dd');
    if (dateObj instanceof Date) return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat('yyyy-LL-dd');
    if (typeof dateObj === "string") {
      const dt = DateTime.fromISO(dateObj, {zone: 'utc'});
      if (dt.isValid) return dt.toFormat('yyyy-LL-dd');
      const d = new Date(dateObj);
      if (!isNaN(d.getTime())) return DateTime.fromJSDate(d, {zone: 'utc'}).toFormat('yyyy-LL-dd');
    }
    return DateTime.now().toFormat('yyyy-LL-dd');
  });

  eleventyConfig.addFilter("dateToRfc3339", (dateObj) => {
    if (!dateObj) return DateTime.now().toISO();
    if (dateObj instanceof Date) return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toISO();
    if (typeof dateObj === "string") {
      const dt = DateTime.fromISO(dateObj, {zone: 'utc'});
      if (dt.isValid) return dt.toISO();
      const d = new Date(dateObj);
      if (!isNaN(d.getTime())) return DateTime.fromJSDate(d, {zone: 'utc'}).toISO();
    }
    return DateTime.now().toISO();
  });
  
  eleventyConfig.addFilter("head", (array, n) => {
    if (!array) return [];
    if (!Array.isArray(array)) {
      if (typeof array[Symbol.iterator] === "function" && typeof array !== "string") {
        array = Array.from(array);
      } else {
        return [];
      }
    }
    if (n < 0) {
      return array.slice(n);
    }
    return array.slice(0, n);
  });

  eleventyConfig.addFilter("labTools", (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val.filter(Boolean);
    if (typeof val === "object") {
      return Object.keys(val)
        .filter((k) => /^\d+$/.test(k))
        .sort((a, b) => Number(a) - Number(b))
        .map((k) => val[k])
        .filter((v) => typeof v === "string" && v.trim().length > 0);
    }
    return [];
  });

  eleventyConfig.addFilter("min", (...numbers) => {
    return Math.min.apply(null, numbers);
  });

  eleventyConfig.addFilter("padStart", (val, len, char = '0') => {
    return String(val).padStart(Number(len), char);
  });

  eleventyConfig.addFilter("resolveLogo", (url) => {
    if (!url || typeof url !== 'string') return '';
    url = url.trim();
    if (!url) return '';
    if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    if (url.startsWith('src/')) {
      url = url.replace(/^src\//, '/');
    } else if (url.startsWith('public/')) {
      url = url.replace(/^public\//, '/');
    }
    if (!url.startsWith('/')) {
      url = '/' + url;
    }
    return url;
  });

  eleventyConfig.addFilter("safeUrl", (url) => {
    if (!url || typeof url !== "string") return "#";
    const trimmed = url.trim();
    if (
      trimmed.startsWith("/") ||
      trimmed.startsWith("#") ||
      /^https?:\/\//i.test(trimmed) ||
      /^mailto:/i.test(trimmed)
    ) {
      return trimmed;
    }
    return "#";
  });

  // Helper to filter published posts
  function isPublishedPost(item) {
    if (!item || !item.data) return false;
    if (item.data.status && String(item.data.status).toLowerCase() === "draft") return false;
    if (item.data.status && String(item.data.status).toLowerCase() === "unpublished") return false;
    if (item.data.draft === true || item.data.draft === "true") return false;
    if (item.data.published === false || item.data.published === "false") return false;
    return true;
  }

  function isDraftData(data) {
    if (!data) return false;
    if (data.draft === true || data.draft === "true") return true;
    if (data.published === false || data.published === "false") return true;
    if (data.status && ["draft", "unpublished"].includes(String(data.status).toLowerCase())) return true;
    return false;
  }

  // Prevent unpublished/draft entries from generating public files
  eleventyConfig.addGlobalData("eleventyComputed", {
    permalink: (data) => (isDraftData(data) ? false : data.permalink),
    eleventyExcludeFromCollections: (data) =>
      isDraftData(data) ? true : data.eleventyExcludeFromCollections,
  });

  // Collections
  eleventyConfig.addCollection("posts", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(isPublishedPost)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  });

  eleventyConfig.addCollection("featuredPosts", function(collectionApi) {
    const posts = collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(isPublishedPost)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    return posts.filter(post => post.data && (post.data.featured === true || post.data.pinned === true));
  });

  eleventyConfig.addCollection("postYears", function(collectionApi) {
    const years = new Set();
    collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(isPublishedPost)
      .forEach(item => {
        if (item.date) {
          const d = new Date(item.date);
          if (!isNaN(d.getTime())) years.add(String(d.getUTCFullYear()));
        }
      });
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  });

  eleventyConfig.addCollection("projects", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/projects/*.md")
      .filter(isPublishedPost)
      .sort((a, b) => {
        const orderA = Number((a.data && a.data.order) || 999);
        const orderB = Number((b.data && b.data.order) || 999);
        if (orderA !== orderB) return orderA - orderB;
        return String((a.data && a.data.title) || a.fileSlug || "").localeCompare(String((b.data && b.data.title) || b.fileSlug || ""));
      });
  });

  eleventyConfig.addCollection("labs", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/labs/*.md")
      .filter(isPublishedPost)
      .sort((a, b) => {
        const orderA = Number((a.data && a.data.order) || 999);
        const orderB = Number((b.data && b.data.order) || 999);
        if (orderA !== orderB) return orderA - orderB;
        return String(a.fileSlug || "").localeCompare(String(b.fileSlug || ""));
      });
  });

  eleventyConfig.addCollection("research", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/research/*.md").reverse();
  });

  eleventyConfig.addCollection("downloads", function(collectionApi) {
    return collectionApi.getFilteredByGlob("src/downloads/*.md").reverse();
  });
  
  eleventyConfig.addCollection("categories", function(collectionApi) {
    let categories = new Set();
    collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(isPublishedPost)
      .forEach(item => {
        if (item.data && item.data.categories) {
          let cats = item.data.categories;
          if (typeof cats === "string") cats = [cats];
          if (Array.isArray(cats)) {
            for (let cat of cats) {
              if (cat) categories.add(cat);
            }
          }
        }
      });
    return Array.from(categories).sort();
  });

  eleventyConfig.addCollection("categoryCounts", function(collectionApi) {
    let counts = {};
    collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(isPublishedPost)
      .forEach(item => {
        if (item.data && item.data.categories) {
          let cats = item.data.categories;
          if (typeof cats === "string") cats = [cats];
          if (Array.isArray(cats)) {
            for (let cat of cats) {
              if (cat) {
                counts[cat] = (counts[cat] || 0) + 1;
              }
            }
          }
        }
      });
    return counts;
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    },
    templateFormats: ["md", "njk", "html", "liquid"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
