require("dotenv").config();
const { REST, Routes, SlashCommandBuilder } = require("discord.js");

const commands = [
  new SlashCommandBuilder().setName("setupverify").setDescription("Buat pesan verify dengan tombol."),
  new SlashCommandBuilder().setName("setstats").setDescription("Set channel untuk server stats.")
    .addChannelOption(opt => opt.setName("channel").setDescription("Channel stats").setRequired(true)),
  new SlashCommandBuilder().setName("setwelcome").setDescription("Set channel untuk welcome message.")
    .addChannelOption(opt => opt.setName("channel").setDescription("Channel welcome").setRequired(true)),
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log("🔁 Registering commands...");
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log("✅ Slash commands berhasil dibuat!");
  } catch (err) {
    console.error(err);
  }
})();
