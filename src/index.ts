import { setUser,readConfig } from './config.js';
import { 
    CommandsRegistry, 
    handlerLogin, 
    handlerRegister, 
    handlerReset,
    handlerUsers,
    handlerAgg,
    handlerAddFeed,
    handlerFeeds,
    registerCommand, 
    runCommand, 
    handlerFollowFeed,
    handlerFollowing,
    middlewareLoggedIn,
    handlerUnfollow,
    handlerBrowse,
} from './commands.js';


async function main() {

    try{
        const registry: CommandsRegistry = {};

        await registerCommand(registry, 'login', handlerLogin);
        await registerCommand(registry, 'register', handlerRegister);
        await registerCommand(registry, 'reset', handlerReset);
        await registerCommand(registry, 'users', handlerUsers);
        await registerCommand(registry, 'agg', handlerAgg);
        await registerCommand(registry, 'addfeed', middlewareLoggedIn(handlerAddFeed));
        await registerCommand(registry, 'feeds', handlerFeeds);
        await registerCommand(registry, 'follow', middlewareLoggedIn(handlerFollowFeed));
        await registerCommand(registry, 'following', middlewareLoggedIn(handlerFollowing));
        await registerCommand(registry, 'unfollow', middlewareLoggedIn(handlerUnfollow));
        await registerCommand(registry, 'browse', middlewareLoggedIn(handlerBrowse));

        const args = process.argv.slice(2);

        if(args.length == 0){
            console.error("No command provided");
            process.exit(1);
        }
        const cmdName = args[0];
        const cmdArgs = args.slice(1);
        await runCommand(registry, cmdName, ...cmdArgs);

        process.exit(0);
    }
    catch(err){
        console.error(`Error: ${err.message}`);
        process.exit(1);
    }
}

main();