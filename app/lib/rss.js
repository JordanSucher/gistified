// this file for retrieving data from a podcasts rss feed and inserting it into the database. Both for publications and episodes.

import Parser from "rss-parser";

export async function getPodDetails(url) {
    try {
        let parser = new Parser({ customFields: { feed: ['itunes:new-feed-url'] } });
        let feed = await parser.parseURL(url);
        let imageUrl = feed.image?.url || feed.itunes?.image || null
        let details = {
            title: feed.title,
            description: feed.description,
            imageUrl: imageUrl,
            // Addresses the feed gives for itself (its self-link, or where it has
            // moved to). A show often has several feed addresses.
            ownUrls: [feed.feedUrl, feed['itunes:new-feed-url']].filter(u => u && u !== url),
            // Recent audio links, to recognize a show we already have under
            // another feed address
            episodeUrls: (feed.items || []).slice(0, 10).map(i => i.enclosure?.url).filter(Boolean)
        }
        return details
    }
    catch (e) {
        console.log(e)
        return null
    }
}

export async function getLatestEpisodes(url) {

    let parser = new Parser();
    let feed = await parser.parseURL(url);

    if (!feed) {
        return null;
    }

    feed = feed.items.slice(0,3).map((item) => {
        return {
            url: item.enclosure.url,
            title: item.title,
            description: item.description,
            pubDate: item.pubDate
        }
    })

    return feed;
}


// getPublication('https://www.thisamericanlife.org/podcast/rss.xml')



