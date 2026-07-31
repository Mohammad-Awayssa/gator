import { XMLParser } from "fast-xml-parser";

export type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    }; 
}

export type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
}

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
    const respone = await fetch(feedURL,{
        headers: {
            "User-Agent": "gator",
            },
        });
    
        const xml = await respone.text();

        const parser = new XMLParser({
            processEntities: false,
        });

        const data = parser.parse(xml);

        const channel = data.rss?.channel;

        if (!channel) {
            throw new Error("RSS channel not found in the feed.");
        }

        const title = channel.title;
        const link = channel.link;
        const description = channel.description;

        if (
            typeof title !== "string" ||
            typeof link !== "string" ||
            typeof description !== "string"
        ) {
            throw new Error("Invalid channel");
        }

        let items = [];

        if (channel.item) {
            items = Array.isArray(channel.item)
                ? channel.item
                : [channel.item];
        }

        const validItems: RSSItem[] = [];

        for (const item of items) {
            if (
                typeof item.title !== "string" ||
                typeof item.link !== "string" ||
                typeof item.description !== "string" ||
                typeof item.pubDate !== "string"
            ){
                continue;
            }

            validItems.push({
                title: item.title,
                link: item.link,
                description: item.description,
                pubDate: item.pubDate,
            });
        }

        return {
            channel: {
                title,
                link,
                description,
                item: validItems
            }
        };

    }