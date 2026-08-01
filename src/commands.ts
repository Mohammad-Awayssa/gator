import { setUser,readConfig } from './config';
import { createUser, deleteAllUsers, getUserByName, getUsers } from './lib/db/queries/user.js';
import {fetchFeed} from './rss.js';
import { createFeed,createFeedFollow,getFeedByURL,getFeeds, getFeedFollowsForUser, deleteFeedFollowByURL, getNextFeedToFetch, markFeedFetched } from './lib/db/queries/feed.js';
import { User } from './lib/db/schema.js';
import { createPost, getPostsForUser } from './lib/db/queries/post';
type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export type CommandsRegistry = {
    [cmdName: string]: CommandHandler;
}

export type UserCommandHandler = (cmdName: string,user: User, ...args: string[]) => Promise<void>;


export function middlewareLoggedIn(
    handler: UserCommandHandler
): CommandHandler {

    return async (cmdName: string, ...args: string[]) => {

        const cfg = readConfig();

        const user = await getUserByName(
            cfg.currentUserName || ""
        );

        if (!user) {
            throw new Error(
                "No user logged in. Please login first."
            );
        }

        await handler(cmdName, user, ...args);
    };
}

export async function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
    registry[cmdName] = handler;
}

export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
    const handler = registry[cmdName];
    if(!handler){
        throw new Error(`Command ${cmdName} not found`);
    }
    await handler(cmdName, ...args);
}

export async function handlerLogin(cmdName: string, ...args: string[]){
    if(args.length == 0){
        throw new Error("No username provided for login command");
    }

    const userName = args[0];
    const user = await getUserByName(userName);

    if(!user){
        throw new Error(`User ${userName} does not exist`);
    }


    const cfg = readConfig();
    setUser(cfg, userName);

    console.log(`User ${userName} logged in successfully`);
}

export async function handlerRegister(cmdName: string, ...args: string[]){
    if(args.length == 0){
        throw new Error("No username provided for register command");
    }
    const userName = args[0];
    const existingUser = await getUserByName(userName);

    if(existingUser){
        throw new Error(`User ${userName} already exists`);
    }
    const newUser = await createUser(userName);

    const cfg = readConfig();
    setUser(cfg, userName);
    console.log(`User ${newUser.name} created successfully`);
}

export async function handlerReset(cmdName: string, ...args: string[]){
    await deleteAllUsers();
    console.log("Database users deleted successfully");
}   

export async function handlerUsers(cmdName: string, ...args: string[]){
    const allusers = await getUsers();

    const cfg = readConfig();

    for (const user of allusers){
        if(user.name === cfg.currentUserName){
            console.log(`* ${user.name} (current)`);
        }
        else{
            console.log(`* ${user.name}`);
        }
    }
}

export async function handlerAgg(cmdName: string, ...args: string[]){

    if(args.length < 1){
        throw new Error("Usage: agg <time_between_reqs>");
    }

    const duration = parseDuration(args[0]);

    console.log(
        `Collecting feeds every ${args[0]}`
    );

    await scrapeFeeds();

    const interval = setInterval(()=>{

        scrapeFeeds()
            .catch(console.error);

    }, duration);


    await new Promise<void>((resolve)=>{

        process.on("SIGINT",()=>{

            console.log(
              "Shutting down feed aggregator..."
            );

            clearInterval(interval);

            resolve();

        });

    });
}

export async function handlerAddFeed(cmdName: string,user:User, ...args: string[]){
    if(args.length < 2){
        throw new Error("Usage: addfeed <name> <url>");
    }

    const name = args[0];
    const url = args[1];

    const feed = await createFeed(name, url, user.id);

    const follow = await createFeedFollow(user.id, feed.id);

    console.log(`Feed: ${follow.feedName}`);
    console.log(`User: ${follow.userName}`);

}

export function printFeed(feed: any, user: any){
    console.log(`Feed added successfully for user ${user.name}:`);
    console.log(`* Name: ${feed.name}`);
    console.log(`* URL: ${feed.url}`);
    console.log(`* User ID: ${feed.user_id}`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]){
    const allFeeds = await getFeeds();

    for (const feed of allFeeds){
        console.log(`* Name: ${feed.name}`);
        console.log(`  URL: ${feed.url}`);
        console.log(`  User: ${feed.userName}`);
    }
}

export async function handlerFollowFeed(cmdName: string,user: User, ...args: string[]){
    if(args.length < 1){
        throw new Error("Usage: followfeed <feed_url>");
    }


    const feed = await getFeedByURL(args[0]);

    if(!feed){
        throw new Error(`Feed with URL ${args[0]} does not exist`);
    }

    const follow = await createFeedFollow(user.id, feed.id);

    console.log(`Feed: ${follow.feedName}`);
    console.log(`User: ${follow.userName}`);

}


export async function handlerFollowing(cmdName: string,user: User, ...args: string[]){

    const follows = await getFeedFollowsForUser(user.id);
    
    for(const follow of follows){
        console.log(follow.feedName);
    }

}

export async function handlerUnfollow(cmdName: string,user: User, ...args: string[]){
    if(args.length < 1){
        throw new Error("Usage: unfollow <feed_url>");
    }


    await deleteFeedFollowByURL(user.id, args[0]);

    console.log(`Unfollowed feed with URL ${args[0]} for user ${user.name}`);
}

async function scrapeFeeds(){
    const feed = await getNextFeedToFetch();
    if(!feed){
        console.log("No feeds to fetch");
        return;
    }
    console.log(`Fetching feed: ${feed.name}`);

    try{
        const rss = await fetchFeed(feed.url);

        await markFeedFetched(feed.id);

        for(const item of rss.channel.item){
            await createPost(
                item.title,
                item.link,
                item.description || null,
                item.pubDate ? new Date(item.pubDate) : null,
                feed.id
            );
        }
    } catch (error) {
        console.error(`Error fetching feed: ${feed.name}`);
        console.error(error);
    }

}

function parseDuration(durationStr:string):number {

    const regex = /^(\d+)(ms|s|m|h)$/;

    const match = durationStr.match(regex);

    if(!match){
        throw new Error("Invalid duration");
    }


    const amount = Number(match[1]);
    const unit = match[2];


    switch(unit){
        case "ms":
            return amount;

        case "s":
            return amount * 1000;

        case "m":
            return amount * 60 * 1000;

        case "h":
            return amount * 60 * 60 * 1000;
    }

    return 0;
}

export async function handlerBrowse(cmdName: string,user: User, ...args: string[]){
    let limit = 2;

    if(args.length > 0){
        limit = parseInt(args[0]);
    }

    const posts = await getPostsForUser(user.id, limit);

    for(const post of posts){
        console.log(`* Title: ${post.title}`);
        console.log(`  URL: ${post.url}`);
        console.log(`  Description: ${post.description}`);
        console.log(`  Published At: ${post.publishedAt}`);
        console.log(`  Feed Name: ${post.feedName}`);
    }
}