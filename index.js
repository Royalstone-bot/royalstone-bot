require("dotenv").config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const fetch = require("node-fetch");
const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

const configPath = "./config.json";
if (!fs.existsSync(configPath)) fs.writeFileSync(configPath, JSON.stringify({}));

// === READY ===
client.once("ready", () => {
  console.log(`✅ ${client.user.tag} siap membantu Royalstone RP!`);
  setInterval(updateStats, 60000);
});

// === SLASH COMMAND HANDLER ===
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

  // /setupverify
  if (interaction.commandName === "setupverify") {
    const embed = new EmbedBuilder()
      .setTitle("🔰 Royalstone Roleplay Verification")
      .setDescription("Klik tombol di bawah untuk verifikasi dan mendapatkan role civilian.\n\n> Harap hormati sesama player dan pisahkan IC & OOC.")
      .setColor("Blue");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("verify_btn")
        .setLabel("✅ Verify Sekarang")
        .setStyle(ButtonStyle.Success)
    );

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: "Pesan verify berhasil dikirim!", ephemeral: true });
  }

  // /setstats
  if (interaction.commandName === "setstats") {
    const channel = interaction.options.getChannel("channel");
    config.statsChannel = channel.id;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    await interaction.reply(`📊 Channel stats diset ke ${channel}`);
    updateStats();
  }

  // /setwelcome
  if (interaction.commandName === "setwelcome") {
    const channel = interaction.options.getChannel("channel");
    config.welcomeChannel = channel.id;
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    await interaction.reply(`👋 Channel welcome diset ke ${channel}`);
  }
});

// === VERIFY BUTTON ===
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;
  if (interaction.customId === "verify_btn") {
    const role = interaction.guild.roles.cache.find(r => r.name.toLowerCase().includes("civilian"));
    if (!role) return interaction.reply({ content: "❌ Role 'civilian' tidak ditemukan!", ephemeral: true });

    await interaction.member.roles.add(role);
    await interaction.reply({ content: "✅ Kamu sudah terverifikasi sebagai civilian Royalstone!", ephemeral: true });
  }
});

// === AUTO WELCOME ===
client.on("guildMemberAdd", async (member) => {
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  if (!config.welcomeChannel) return;
  const ch = member.guild.channels.cache.get(config.welcomeChannel);
  if (ch) {
    ch.send(`👋 Selamat datang <@${member.id}> di **Royalstone Roleplay!**\nJangan lupa verify dulu di channel verifikasi, dan hormati semua player lain.`);
  }
});

// === SERVER STATUS ===
async function updateStats() {
  try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    if (!config.statsChannel) return;
    const channel = await client.channels.fetch(config.statsChannel);
    const res = await fetch(`http://${process.env.FIVEM_IP}/players.json`);
    const players = await res.json();

    await channel.setName(`👥 Players: ${players.length}`);
  } catch (err) {
    console.log("⚠️ Gagal ambil data FiveM atau ubah channel:", err.message);
  }
}

console.log("TOKEN:", process.env.DISCORD_TOKEN ? "TERBACA ✅" : "TIDAK TERBACA ❌");
client.login(process.env.DISCORD_TOKEN);
