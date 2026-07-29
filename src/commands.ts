import { setUser,readConfig } from './config';
import { createUser, getUserByName } from './lib/db/queries/user';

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

