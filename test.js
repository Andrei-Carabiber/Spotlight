// test.js
const path = require('path');
const makeAnalyzer = require('./model/analyzer');

// optional: let user specify folder manually
const folder = path.resolve('./public/Spotify Extended Streaming History');

// create an instance of the analyzer
const analyzer = makeAnalyzer(folder);

console.log("Analyzing Spotify data from:", folder);

try {
  const results = analyzer.analyze();

  console.log("\n🎵 Top 5 Songs:");
  console.table(results.topSongs);

  console.log("\n💿 Top 5 Albums:");
  console.table(results.topAlbums);

  console.log("\n👨‍🎤 Top 5 Artists:");
  console.table(results.topAuthors);

} catch (err) {
  console.error("Error during analysis:", err.message);
}