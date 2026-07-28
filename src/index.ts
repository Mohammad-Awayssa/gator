import { setUser,readConfig } from './config';
import { CommandsRegistry, handlerLogin, registerCommand, runCommand } from './commands';
function main() {

    try{
        const registry: CommandsRegistry = {};

        registerCommand(registry, 'login', handlerLogin);
        
        const args = process.argv.slice(2);

        if(args.length == 0){
            console.error("No command provided");
            process.exit(1);
        }
        const cmdName = args[0];
        const cmdArgs = args.slice(1);
        runCommand(registry, cmdName, ...cmdArgs);
    }
    catch(err){
        console.error(`Error: ${err.message}`);
        process.exit(1);
    }
}

main();