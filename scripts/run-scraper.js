process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, "--dns-result-order=ipv4first"].filter(Boolean).join(" ");
require("../src/lib/bots/catalog/scrape-midas-fashion.ts");
