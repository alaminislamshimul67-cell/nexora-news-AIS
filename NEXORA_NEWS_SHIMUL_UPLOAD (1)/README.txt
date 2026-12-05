NEXORA NEWS — SHIMUL

এই ZIP-এ থাকা ফাইলগুলো GitHub Pages-এ প্রকাশযোগ্য একটি PWA news reader।

ফিচার:
- Scholarship, Study Abroad, Biotechnology, Discoveries, Education, Jobs, World, Bangladesh বিভাগ
- Google News RSS ফলাফল rss2json দিয়ে আনা হয়
- Search, bookmarks, dark mode, responsive layout, PWA manifest ও service worker

গুরুত্বপূর্ণ সীমাবদ্ধতা:
- খবরের ফিড ইন্টারনেট-নির্ভর; rss2json/Google News RSS বন্ধ বা সীমাবদ্ধ হলে খবর নাও আসতে পারে।
- Scholarship-এর deadline/eligibility স্বয়ংক্রিয়ভাবে যাচাই করা হয় না; আবেদন করার আগে official source দেখুন।
- এই ZIP-এ app-closed push notification বা AI Bangla summary backend নেই।
- GitHub Pages-এ deploy করার জন্য ZIP extract করে repository-র root-এ ফাইলগুলো রাখতে হবে; ZIP ফাইলটিকে সরাসরি Pages source হিসেবে চালানো যায় না।
