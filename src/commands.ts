import { setUser,readConfig } from './config';
import { createUser, deleteAllUsers, getUserByName, getUsers } from './lib/db/queries/user.js';
import {fetchFeed} from './rss.js';
import { createFeed,createFeedFollow,getFeedByURL,getFeeds, getFeedFollowsForUser } from './lib/db/queries/feed.js';

type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export type CommandsRegistry = {
    [cmdName: string]: CommandHandler;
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
    const feed = await fetchFeed("https://www.wagslane.dev/index.xml");
    console.log(JSON.stringify(feed, null, 2));
}

export async function handlerAddFeed(cmdName: string, ...args: string[]){
    if(args.length < 2){
        throw new Error("Usage: addfeed <name> <url>");
    }

    const name = args[0];
    const url = args[1];

    const cfg = readConfig();
    const user = await getUserByName(cfg.currentUserName || "");

    if(!user){
        throw new Error("No user logged in. Please login first.");
    }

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

export async function handlerFollowFeed(cmdName: string, ...args: string[]){
    if(args.length < 1){
        throw new Error("Usage: followfeed <feed_url>");
    }

    const cfg = readConfig();
    const user = await getUserByName(cfg.currentUserName || "");
    if(!user){
        throw new Error("No user logged in. Please login first.");
    }

    const feed = await getFeedByURL(args[0]);

    if(!feed){
        throw new Error(`Feed with URL ${args[0]} does not exist`);
    }

    const follow = await createFeedFollow(user.id, feed.id);

    console.log(`Feed: ${follow.feedName}`);
    console.log(`User: ${follow.userName}`);

}


export async function handlerFollowing(cmdName: string, ...args: string[]){
    const cfg = readConfig();
    const user = await getUserByName(cfg.currentUserName || "");

    if(!user){
        throw new Error("No user logged in. Please login first.");
    }

    const follows = await getFeedFollowsForUser(user.id);
    
    for(const follow of follows){
        console.log(follow.feedName);
    }

}
