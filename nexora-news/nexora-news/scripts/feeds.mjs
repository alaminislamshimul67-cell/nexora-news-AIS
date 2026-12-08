// Free public RSS feeds. No API keys. A feed that fails is skipped and reported in data/news.json.
export const MAX_AGE_DAYS = { world: 7, bangladesh: 7, technology: 7, science: 14, business: 7, health: 10 };

export const FEEDS = [
  // WORLD
  { category: 'world', source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { category: 'world', source: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { category: 'world', source: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
  { category: 'world', source: 'NPR', url: 'https://feeds.npr.org/1004/rss.xml' },
  { category: 'world', source: 'DW', url: 'https://rss.dw.com/rdf/rss-en-world' },

  // BANGLADESH
  { category: 'bangladesh', source: 'The Daily Star', url: 'https://www.thedailystar.net/frontpage/rss.xml' },
  { category: 'bangladesh', source: 'The Daily Star', url: 'https://www.thedailystar.net/news/bangladesh/rss.xml' },
  { category: 'bangladesh', source: 'Dhaka Tribune', url: 'https://www.dhakatribune.com/feed' },
  { category: 'bangladesh', source: 'The Business Standard', url: 'https://www.tbsnews.net/bangladesh/rss.xml' },
  { category: 'bangladesh', source: 'Prothom Alo English', url: 'https://en.prothomalo.com/feed/' },
  { category: 'bangladesh', source: 'Dhaka Tribune', url: 'https://www.dhakatribune.com/feed/others' },
  { category: 'bangladesh', source: 'Dhaka Tribune', url: 'https://www.dhakatribune.com/feed/business' },
  // Google News RSS is a free, keyless safety net: each story still shows its real publisher as the source.
  { category: 'bangladesh', source: 'Google News', googleNews: true, max: 25,
    url: 'https://news.google.com/rss/search?q=Bangladesh+when:2d&hl=en-BD&gl=BD&ceid=BD:en' },
  { category: 'bangladesh', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/search?q=Dhaka+when:2d&hl=en-BD&gl=BD&ceid=BD:en' },
  { category: 'world', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en&gl=US&ceid=US:en' },
  { category: 'technology', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en&gl=US&ceid=US:en' },
  { category: 'science', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=en&gl=US&ceid=US:en' },
  { category: 'business', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en&gl=US&ceid=US:en' },
  { category: 'health', source: 'Google News', googleNews: true, max: 15,
    url: 'https://news.google.com/rss/headlines/section/topic/HEALTH?hl=en&gl=US&ceid=US:en' },

  // TECHNOLOGY
  { category: 'technology', source: 'BBC Technology', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  { category: 'technology', source: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
  { category: 'technology', source: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
  { category: 'technology', source: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
  { category: 'technology', source: 'WIRED', url: 'https://www.wired.com/feed/rss' },

  // SCIENCE & DISCOVERIES
  { category: 'science', source: 'BBC Science', url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml' },
  { category: 'science', source: 'NASA', url: 'https://www.nasa.gov/feed/' },
  { category: 'science', source: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/top/science.xml' },
  { category: 'science', source: 'Space.com', url: 'https://www.space.com/feeds/all' },
  { category: 'science', source: 'Phys.org', url: 'https://phys.org/rss-feed/' },
  { category: 'science', source: 'Science News', url: 'https://www.sciencenews.org/feed' },

  // BUSINESS
  { category: 'business', source: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
  { category: 'business', source: 'CNBC', url: 'https://www.cnbc.com/id/10001147/device/rss/rss.html' },
  { category: 'business', source: 'The Guardian', url: 'https://www.theguardian.com/uk/business/rss' },
  { category: 'business', source: 'NPR Business', url: 'https://feeds.npr.org/1006/rss.xml' },
  { category: 'business', source: 'The Business Standard', url: 'https://www.tbsnews.net/economy/rss.xml' },

  // HEALTH
  { category: 'health', source: 'BBC Health', url: 'https://feeds.bbci.co.uk/news/health/rss.xml' },
  { category: 'health', source: 'ScienceDaily', url: 'https://www.sciencedaily.com/rss/top/health.xml' },
  { category: 'health', source: 'NPR Health', url: 'https://feeds.npr.org/1128/rss.xml' },
  { category: 'health', source: 'WHO', url: 'https://www.who.int/rss-feeds/news-english.xml' },
];
