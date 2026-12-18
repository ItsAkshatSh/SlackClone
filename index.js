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
        { name:"Personal Website", url: "https://github.com/ItsAkshatSh/Akshaaaat.xyz", desc: "My personal website"}
    ]
};

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
});

app.command("/akshats-website", async ({ack, respond}) => {
    await ack();
    await respond(`Check out my website: ${ME.website}`);
});

app.command("/akshats-projects", async ({ack, respond}) => {
    await ack();
    let projectsList = ME.projects.map(project => `*${project.name}*: ${project.desc} - <${project.url}|Link>`).join("\n");
    await respond(`Here are some of my projects:\n${projectsList}`);
});

app.command("/akshats-hackatime", async ({ack, respond}) => {
    await ack();
    const headers = { Authorization: `Bearer ${process.env.HACKATIME_ACCESS_TOKEN}` };
    const base = "https://hackatime.com/api/v1/authenticated/";
});