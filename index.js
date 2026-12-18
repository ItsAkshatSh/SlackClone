require("dotenv").config();
const { App } = require("@slack/bolt");

const ME = {
    name: "Akshat",
    bio: "I'm Akshat, a teen in hackclub excited about hardware and the software surrondiing it, feel like super hacker pro yipeee",
    website: "https://akshaaaat.xyz/",
    projects: [
        { name: "Glyph", url: "https://github.com/ItsAkshatSh/Glyph", desc: "Glyph is a NFC PCB card but with an e-ink screen and 3 Cherry MX switches, it includes a Seeed Studio XIAO nRF52840 which runs on a 200 mAH battery!"},
        { name: "Doom's Deck", url: "https://github.com/ItsAkshatSh/DoomsDeck", desc: "Made for Day 3 of Advent of code. Cyberdeck but DOOM themed. yo what's with me and doom"},
        { name: "BatHunt", url: "https://github.com/ItsAkshatSh/BatHunt", desc: "A cave-themed remake of Duck Hunt where you hunt bats instead of ducks! A submission to Hack Club Ember"},
        { name:"Personal Website", url: "https://github.com/ItsAkshatSh/Akshat-SSH", desc: "My personal website"}
    ]
};

const GITHUB_USER = "ItsAkshatSh";

const OVERRIDES = {
  // Glyph: { desc: "NFC e-ink card", image: "https://raw.githubusercontent.com/ItsAkshatSh/Glyph/main/preview.png" },
};

const thumbFor = url => {
  const m = url.match(/github\.com\/([^/]+\/[^/#?]+)/);
  return m
    ? `https://opengraph.githubassets.com/1/${m[1]}`
    : `https://image.thum.io/get/width/1200/crop/700/${url}`;
};

async function getProjects() {
  try {
    const headers = process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {};
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=10`,
      { headers }
    );
    if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
    const repos = (await res.json()).filter(r => !r.fork).slice(0, 4);
    return repos.map(r => ({
      name: r.name,
      url: r.html_url,
      desc: OVERRIDES[r.name]?.desc || r.description || "No description",
      image: OVERRIDES[r.name]?.image,
    }));
  } catch (err) {
    console.error("GitHub fetch failed, using fallback:", err.message);
    return ME.projects;
  }
}

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
});

app.command("/akshats-website", async ({ack, respond}) => {
    await ack();
    await respond(`Check out my website: ${ME.website}`);
});

app.command("/akshats-projects", async ({ ack, respond }) => {
  await ack();
  const projects = await getProjects();

  const blocks = [
    { type: "header", text: { type: "plain_text", text: "My latest projects" } },
  ];
  for (const p of projects.slice(0, 8)) {
    blocks.push(
      {
        type: "section",
        text: { type: "mrkdwn", text: `*${p.name}*\n${p.desc}\n<${p.url}|View project>` },
      },
      {
        type: "image",
        image_url: p.image || thumbFor(p.url),
        alt_text: p.name,
      },
      { type: "divider" }
    );
  }

  await respond({ response_type: "in_channel", text: "My latest projects", blocks });
});

const day = (date) => date.toISOString().slice(0, 10);

app.command("/akshats-hackatime", async ({ ack, respond }) => {
    await ack();
    const headers = { Authorization: `Bearer ${process.env.HACKATIME_ACCESS_TOKEN}` };
    const base = "https://hackatime.hackclub.com/api/v1/authenticated/";

    try {
        const end = new Date();
        const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const [hoursRes, streakRes, projRes] = await Promise.all([
            fetch(`${base}hours?start_date=${day(start)}&end_date=${day(end)}`, { headers }),
            fetch(`${base}streak`, { headers }),
            fetch(`${base}projects`, { headers })
        ]);

        if (!hoursRes.ok) throw new Error(`Failed to fetch hours: ${hoursRes.statusText}`);

        const hoursData = await hoursRes.json();
        const streakData = streakRes.ok ? await streakRes.json() : null;
        const projData = projRes.ok ? await projRes.json() : null;

        const weekSeconds = hoursData?.total_seconds ?? hoursData?.seconds;
        const weekHours = weekSeconds != null
            ? (Number(weekSeconds) / 3600).toFixed(1)
            : (hoursData?.hours ?? 0);

        const streakDays = streakData?.streak_days ?? streakData?.streak ?? 0;

        const skip = new Set(["Downloads", "d:"]);
        const topProjects = (projData?.projects || [])
            .filter((p) => p?.name && !skip.has(p.name))
            .map((p) => {
                const sec = p.total_seconds ?? p.seconds ?? (p.hours != null ? Number(p.hours) * 3600 : 0);
                return { name: p.name, seconds: Number(sec) || 0 };
            })
            .sort((a, b) => b.seconds - a.seconds)
            .slice(0, 5)
            .map((p) => `*${p.name}*: ${(p.seconds / 3600).toFixed(1)} hours`)
            .join("\n");

        await respond(
            `In the past week, I've logged *${weekHours} hours* on Hackatime.\n` +
            `Current streak: *${streakDays} days*\n` +
            `Top 5 Projects:\n${topProjects || "No projects found."}`
        );
    } catch (error) {
        console.error("Error fetching Hackatime data:", error);
        await respond("Sorry, I couldn't fetch your Hackatime data at the moment.");
    }
});


app.event("app_mention", async ({ event, say }) => {
    await say({
        text: `Hello <@${event.user}>! I'm Akshat's bot. You can ask me about his website, projects, or Hackatime stats!(/akshats-website, /akshats-projects, /akshats-hackatime)`,
        thread_ts: event.ts
    });
});

app.event("member_joined_channel", async ({ event, client, context}) => {
    if (event.channel === process.env.WELCOME_CHANNEL) {
        try {
            await client.chat.postMessage({
                channel: event.channel,
                text: `Welcome to the channel, <@${event.user}>! I'm Akshat's bot. You can ask me about his website, projects, or Hackatime stats!(/akshats-website, /akshats-projects, /akshats-hackatime)`
            });
        } catch (error) {
            console.error("Error sending welcome message:", error);
        }

    }
});

const http = require("http");
http
  .createServer((req, res) => {
    res.writeHead(200);
    res.end("ok");
  })
  .listen(process.env.PORT || 3000);

(async () => {
    await app.start(process.env.PORT || 3000);
    console.log("bot is running!");
})();