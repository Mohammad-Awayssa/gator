import { db } from '..';
import { feedFollows, feeds, posts } from '../schema';
import { eq, desc } from 'drizzle-orm';

export async function createPost(
    title: string,
    url: string,
    description: string|null,
    publishedAt: Date|null,
    feedId: string
) {
    const [post] = await db
        .insert(posts)
        .values({
            title,
            url,
            description,
            publishedAt,
            feed_id: feedId,
        })
        .returning(); 
    
    return post;    
}

export async function getPostsForUser(
    userId: string,
    limit: number
) {

    return await db
        .select({
            title: posts.title,
            url: posts.url,
            description: posts.description,
            publishedAt: posts.publishedAt,
            feedName: feeds.name,
        })
        .from(posts)
        .innerJoin(
            feeds,
            eq(posts.feed_id, feeds.id)
        )
        .innerJoin(
            feedFollows,
            eq(feedFollows.feed_id, feeds.id)
        )
        .where(
            eq(feedFollows.user_id, userId)
        )
        .orderBy(
            desc(posts.publishedAt)
        )
        .limit(limit);
}