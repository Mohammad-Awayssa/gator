# Gator

A CLI RSS feed aggregator built with TypeScript, PostgreSQL, and Drizzle ORM.

## Requirements

- Node.js
- PostgreSQL
- npm

## Installation

git clone ...
cd gator
npm install

## Database Setup

Create a PostgreSQL database.

Example:

createdb gator

Run migrations:

npm run migrate


## Configuration

Create:

~/.gatorconfig.json

Example:

{
  "db_url": "postgres://username:password@localhost:5432/gator",
  "current_user_name": "your_username"
}


## Commands

### Users

Register a user:

npm run start register <username>


Login:

npm run start login <username>


List users:

npm run start users


### Feeds

Add a feed:

npm run start addfeed <name> <url>


List feeds:

npm run start feeds


Follow a feed:

npm run start follow <url>


Unfollow a feed:

npm run start unfollow <url>


Show followed feeds:

npm run start following


### Aggregator

Start fetching feeds:

npm run start agg <duration>


Example:

npm run start agg 1m


### Posts

Browse posts:

npm run start browse


Browse with limit:

npm run start browse 10


## Technologies

- TypeScript
- Node.js
- PostgreSQL
- Drizzle ORM
- RSS parsing