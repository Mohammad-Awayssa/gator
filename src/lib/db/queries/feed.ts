import { db } from '..';
import { feedFollows, feeds, users } from '../schema';

import { eq, and, sql} from 'drizzle-orm';

export async function createFeed(name: string, url: string, userId: string) {
    const [result] = await db.insert(feeds).values({ name, url, user_id: userId }).returning();
    return result;
}

export async function getFeeds(){
    const result = await db
        .select({
            id: feeds.id,
            name: feeds.name,
            url: feeds.url,
            userName: users.name,
        })
        .from(feeds)
        .innerJoin(users, eq(feeds.user_id, users.id));

    return result;
}

export async function getFeedByURL(url: string) {
    const [feed] = await db
        .select()
        .from(feeds)
        .where(eq(feeds.url, url));

    return feed;
}

export async function createFeedFollow(userId: string, feedId: string) {
    const [newFollow] = await db
        .insert(feedFollows)
        .values({
            user_id: userId,
            feed_id: feedId,
        })
        .returning();
        
    const [result] = await db
        .select({
            id: feedFollows.id,
            createdAt: feedFollows.createdAt,
            updatedAt: feedFollows.updatedAt,
            userId: feedFollows.user_id,
            feedId: feedFollows.feed_id,

            userName: users.name,
            feedName: feeds.name,
        })
        .from(feedFollows)
        .innerJoin(users, eq(feedFollows.user_id, users.id))
        .innerJoin(feeds, eq(feedFollows.feed_id, feeds.id))
        .where(eq(feedFollows.id, newFollow.id));

    return result;
}

export async function getFeedFollowsForUser(userId: string) {
    const result = await db
        .select({
            id: feedFollows.id,
            createdAt: feedFollows.createdAt,
            updatedAt: feedFollows.updatedAt,
            feedName: feeds.name,
            userName: users.name,
        })
        .from(feedFollows)
        .innerJoin(users, eq(feedFollows.user_id, users.id))
        .innerJoin(feeds, eq(feedFollows.feed_id, feeds.id))
        .where(eq(feedFollows.user_id, userId));

    return result;
}

export async function deleteFeedFollowByURL(userId: string, feedUrl: string) {
    const feed = await getFeedByURL(feedUrl);
    if (!feed) {
        throw new Error(`Feed with URL ${feedUrl} does not exist`);
    }
    await db
        .delete(feedFollows)
        .where(
            and(
                eq(feedFollows.feed_id, feed.id),
                eq(feedFollows.user_id, userId)
            )
        );
}

export async function markFeedFetched(feedId: string) {
    await db
        .update(feeds)
        .set({
            lastFetchedAt: new Date(),
            updatedAt: new Date(),
        })
        .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
    const [feed] = await db
        .select()
        .from(feeds)
        .orderBy(
            sql`${feeds.lastFetchedAt} NULLS FIRST`
        )
        .limit(1);

    return feed;
}