<div align="center">

# Akshat's Clanker Clone

A Slack bot that acts as a clone of me.

![Anchor](https://img.shields.io/badge/Running%20on-Anchor-07162A)
![UptimeRobot](https://img.shields.io/badge/Watched%20by-UptimeRobot-3BD671)
![Node.js](https://img.shields.io/badge/Made%20with-Node.js-FFD700?logo=nodedotjs&logoColor=white)

Built for **Hack Club Advent Day 4**. The bot lives in my personal channel, **#daily-shenanigans-with-akshat**.

</div>



## Features

**Welcomer**
Greets every new member who joins the channel with a custom message and an @mention.

**Slash commands**

| Command | What it does |
|---|---|
| `/akshats-hackatime` | Shows my live Hackatime stats: last 7 days of coding time, current streak and top projects |
| `/akshats-projects` | Shows my latest GitHub projects with thumbnails, pulled live so it updates as I push |
| `/akshats-website` | Links to my website |

It also replies when you @mention it.

## How it works

- Built with Node.js and uses the Slack Bolt SDK, connected through Socket Mode
- Stats come from the Hackatime API using an OAuth access token. It calls the `hours`, `streak` and `projects` endpoints
- The projects come from the GitHub API using a fine-grained, read-only token for public repos.
- The bot runs on Anchor. Free instances go to sleep after 15 minutes without traffic, so I use UptimeRobot to ping a small health endpoint and keep it online all the time



<div align="left">


<h6>made with love by Akshat's clanker</h6>

</div>
