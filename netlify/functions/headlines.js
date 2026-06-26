"use strict";

const NEWS_FEEDS = [
  { source: "G1", url: "https://g1.globo.com/rss/g1/" },
  { source: "New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml" },
  { source: "BBC News", url: "http://feeds.bbci.co.uk/news/world/rss.xml" },
  { source: "Reuters", url: "https://feeds.reuters.com/Reuters/worldNews" },
];

const REQUEST_TIMEOUT_MS = 7000;
const MAX_ITEMS_PER_FEED = 4;

function decodeXmlEntities(text = "") {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    .trim();
}

function stripTags(text = "") {
  const withoutCdata = text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1");
  return decodeXmlEntities(withoutCdata.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
}

function extractTagText(block, tagName) {
  const regex = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(regex);
  return match ? stripTags(match[1]) : "";
}

function extractLink(block) {
  const attrMatch = block.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/i);
  if (attrMatch?.[1]) {
    return decodeXmlEntities(attrMatch[1]);
  }

  const textMatch = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
  if (textMatch?.[1]) {
    return stripTags(textMatch[1]);
  }
  return "";
}

function parseFeedItems(xml = "", source = "Feed") {
  const itemBlocks = [];
  const rssMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const atomMatches = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  itemBlocks.push(...rssMatches, ...atomMatches);

  return itemBlocks.slice(0, MAX_ITEMS_PER_FEED).map((block) => {
    const title = extractTagText(block, "title");
    const link = extractLink(block);
    const publishedAt =
      extractTagText(block, "pubDate") ||
      extractTagText(block, "published") ||
      extractTagText(block, "updated");

    return {
      source,
      title,
      link,
      publishedAt,
    };
  }).filter((item) => item.title && item.link);
}

async function fetchFeed(feed) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(feed.url, {
      method: "GET",
      signal: controller.signal,
      headers: {
        "user-agent": "AP102-News-Agent/1.0",
        accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });

    if (!response.ok) {
      return [];
    }

    const xml = await response.text();
    return parseFeedItems(xml, feed.source);
  } catch (error) {
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}

exports.handler = async () => {
  try {
    const results = await Promise.all(NEWS_FEEDS.map((feed) => fetchFeed(feed)));
    const merged = results.flat();
    const seenTitles = new Set();
    const headlines = merged.filter((item) => {
      const key = item.title.toLowerCase();
      if (seenTitles.has(key)) {
        return false;
      }
      seenTitles.add(key);
      return true;
    }).slice(0, 14);

    return {
      statusCode: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "access-control-allow-origin": "*",
      },
      body: JSON.stringify({ headlines }),
    };
  } catch (error) {
    return {
      statusCode: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "access-control-allow-origin": "*",
      },
      body: JSON.stringify({ headlines: [] }),
    };
  }
};
