NEXORA NEWS — GREEN EARTH EDITION

ফাইল:
- index.html
- style.css
- app.js
- manifest.json
- sw.js

বৈশিষ্ট্য:
1) BREAKING NEWS ticker: বাংলাদেশ + চাকরি/শিক্ষা/স্কলারশিপ/আবিষ্কার ফিডের সাম্প্রতিক শিরোনাম।
2) বাংলাদেশের সব খবর: বাংলা Google News RSS ফিড; বিভাগভিত্তিক ফিল্টার।
3) Career & Discovery: চাকরি, শিক্ষা, স্কলারশিপ ও আবিষ্কার; বাংলা অনুবাদ + মূল English headline।
4) ঘূর্ণায়মান পৃথিবী, দিন-রাতের ছায়া, সূর্য-চাঁদের ভিজ্যুয়াল।
5) মোবাইল/ল্যাপটপ responsive, light/dark theme, ১০ মিনিট পরপর refresh।

গুরুত্বপূর্ণ সীমাবদ্ধতা:
- RSS feed এবং public proxy-র উপর নির্ভরশীল; কোনো feed/proxy বন্ধ বা CORS সীমাবদ্ধ হলে খবর লোড নাও হতে পারে।
- BREAKING NEWS-এ ফিডে পাওয়া সাম্প্রতিক শিরোনাম দেখায়; এটি সব ওয়েবসাইটের প্রতিটি খবরের নিশ্চয়তা দেয় না।
- বাংলাদেশ ডেস্কে ফিডের বাংলা শিরোনাম/বর্ণনা দেখায়। দ্বিতীয় ডেস্কে English headline-এর বাংলা অনুবাদ চেষ্টা করে; অনুবাদ সেবা না চললে English-ই থাকবে।
- এটি শুধু static website; server-side push notification বা guaranteed background updates নেই।
- ZIP-টি তৈরি করা হয়েছে নতুন green design হিসেবে। এটি নিজে থেকে live GitHub Pages সাইটে deploy হয় না।

GitHub Pages:
1. ZIP extract করুন।
2. Repository-র পুরোনো ফাইলগুলোর backup রাখুন।
3. ZIP-এর ভেতরের ফাইলগুলো repository root-এ upload/replace করুন।
4. Commit changes করুন, তারপর Pages deploy শেষ হলে সাইট refresh করুন।
