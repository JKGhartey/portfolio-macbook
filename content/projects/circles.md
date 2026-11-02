## What Circles Is

> Circles isn't out yet. Early access is open on the [landing page](https://circles-fd027.web.app), and the screenshots below are from the app running against demo data.

Circles is a private feed for your closest groups: friends, family, a trip crew. Group chats are where good finds go to get lost. Someone sends the perfect restaurant, and three weeks and four hundred messages later nobody can find it. In a Circle, the song, the restaurant, the photos and the plan stay in one feed the whole group can see, react to and find again.

It's my own product. I'm building all of it: the design, the Flutter app for iOS and Android, the API and the landing page.

![The feed: posts, a plan with RSVPs, and music shared from other apps](/case-studies/circles/circles-feed.png)

The stack: **Flutter, NestJS on Fastify, Prisma, PostgreSQL, Firebase Authentication and Cloud Messaging, Cloudinary**.

## The Feed Is the Product

I wrote one rule into the product doc before any code: if it isn't in the feed, it doesn't exist. So everything a Circle does lands there as a post, with reactions and comments underneath:

- **Links that look like what they are.** Spotify, Apple Music, Instagram, YouTube and TikTok links arrive as proper previews, not bare URLs
- **Polls** for the "where are we eating" argument, with results and who voted
- **Plans** with a date, a place, Going / Maybe / Can't go, a checklist of what to bring and an add-to-calendar button
- **Music with a rating**, so "on repeat since Friday" comes with a verdict

It's built for small groups on purpose. There are no public profiles and no follower counts, and only members of a Circle can see what's in it.

![A Circle's details and members, and the composer](/case-studies/circles/circle-details.png)

## A Design System With a "Never" List

The look starts from the logo: three overlapping circles in gold, maroon and sand, and every colour in the app comes from those. I wrote the rules down as I went, including the things I tried and threw out. A full-width coloured banner at the top of each Circle looked good in a mock and made every screen feel like an ad, so it's on the "never" list now. Screens open on white, and a Circle's identity comes from its name and badge.

## Built to Get Through Review

A social app that lets people post has to handle abuse before the App Store will take it, so moderation was in from the start, not bolted on after a rejection. People can report posts and comments, block someone and manage their blocked list, and nobody gets into the app without agreeing to the terms. Reports go to a queue an admin works through.

The API has the same attitude. The link-preview endpoint only fetches from an allowlist of music and social sites over HTTPS, with an eight-second timeout, so it can't be turned into a proxy that fetches anything. Every signed-in user is rate limited, and link previews get a tighter limit because each one is an outbound request.

## What's Left Before Launch

The features are done. What's left is launch plumbing: the iOS share extension (Android already takes shares from other apps), production hosting for the API, social sign-in setup, and invite links on a real domain. Sharing straight from Instagram or Spotify is the whole point of Circles, so the share extension comes first.
