# WhiteWind is shutting down on March 31, 2027

WhiteWind will shut down at the end of March 31, 2027 (JST). Thank you for writing and reading here.

You can keep posting until the shutdown, but we recommend publishing new posts on your new app.

## Why we are shutting down

WhiteWind was one of the very first apps to build on the AT Protocol. We were able to play our part: helping to get the community going, contributing to it and sharing feedback.

Since then, other good apps have appeared, the ecosystem has grown, and times are changing.

## What stays and what goes

**Stays:** WhiteWind is built on the AT Protocol, so your entries and uploaded images are stored in your own PDS (Personal Data Server), not only on WhiteWind. Shutting down WhiteWind does not delete them.

**Goes:** After the shutdown, you will no longer be able to read or edit entries on whtwnd.com, and links to whtwnd.com will stop working.

Your entries are saved in WhiteWind's own record format (`com.whtwnd.blog.entry`). Other apps will not necessarily show them as they are, so you may need to import or copy them.

## Where to move

We recommend [Leaflet](https://leaflet.pub), a blogging app that also runs on the AT Protocol, so you can sign in with the same account.

[pckt](https://pckt.blog) is another option. It has announced an "Import from WhiteWind" button that copies your entries. Public entries are published, and link-only or author-only entries become private drafts.

## Before the shutdown

1. **Move your entries** to your new app, then check the text, images and links.
2. **Keep a backup.** You can see your entries as JSON at `https://<your-pds>/xrpc/com.atproto.repo.listRecords?repo=<your-handle>&collection=com.whtwnd.blog.entry&limit=100`. If you have more than 100 entries, add `&cursor=<cursor>` using the value returned at the end. This backup does not include image files, so save those separately.
3. **Update your links.** Replace links to whtwnd.com on your profile, website and posts.

## Things to watch out for

- **Do not delete your WhiteWind entries too early.** Your PDS may remove an image once no record uses it. Check that your images are safely in your new app first.
- **Image links point to your PDS.** If you move to another PDS, images that use the old address may stop loading.
- **Link-only and author-only entries are not private.** Those settings only apply on whtwnd.com; the raw data in your PDS is public. Delete anything you do not want to be public, after saving a copy.
