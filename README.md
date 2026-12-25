# One Maintainer

**How much of your app can only one account publish?**

[Open the live page](https://rbbtz.github.io/one-maintainer/)

![Dark circles, one for each npm account, holding dots for the packages only that account can publish](docs/screenshot.png)

## The problem

Installing one package installs everything it needs. Many of those have a single account that can publish them. If that account is stolen or its owner walks away, nobody else can ship the fix.

Express 5.3.0 is one of the most used web frameworks. On December 24, 2026 it brought in 68 packages and 26 had only one publishing account. One person held 17 of them. Across the 1,000 most downloaded npm packages, 539 had one account.

## Who it is for

**Primary user:** an engineering lead, or whoever answers the supply chain question on a customer's security form.

**Job to be done:** show me who we lean on, so we know who to support and what to watch.

## What it does

| Feature | Why it is there |
|---|---|
| A circle for each account | Its size is what rests on it alone |
| Tap a circle | See which packages would have nobody left |
| Paste a package.json | Follows your own dependencies all the way down |
| Who holds the most | A short list of people to sponsor or thank |

## How it works

[deps.dev](https://deps.dev) resolves everything a package pulls in. The npm registry lists the accounts that can publish each one. A package counts as resting on one account when that list has one name.

## Design

The picture is a crowd. A few dark circles carry a lot, and you can take one away to feel what it held.

The colors come from one set in _A Dictionary of Color Combinations_, which Sanzo Wada began in the 1930s. Every project of mine uses the same set. The typeface is Google Sans Flex, under the SIL Open Font License.

## What it cannot tell you

- How many people sit behind an account. Some belong to a team, so this counts keys and not people.
- Who is likely to stop. One careful person often beats five absent ones.
- Whether you could copy the package and keep it going yourself.

## Run it

Plain JavaScript with nothing to install. Serve the folder and open it.

```
python3 -m http.server
npm test
node scripts/snapshot.mjs   # read the sample again
```

## Sources

npm registry and deps.dev, the open dependency graph from Google.

MIT license. Data belongs to its publishers.
