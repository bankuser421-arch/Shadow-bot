require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
if (!token || !clientId) {
  console.error("Missing DISCORD_TOKEN or CLIENT_ID in environment variables.");
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder().setName("ping").setDescription("Check Shadow Bot's response time."),
  new SlashCommandBuilder().setName("help").setDescription("Show Shadow Bot commands."),
  new SlashCommandBuilder().setName("8ball").setDescription("Ask the magic 8-ball a question.")
    .addStringOption(o => o.setName("question").setDescription("Your question").setRequired(true)),
  new SlashCommandBuilder().setName("roll").setDescription("Roll a dice.")
    .addIntegerOption(o => o.setName("sides").setDescription("Number of sides (2–100)").setMinValue(2).setMaxValue(100)),
  new SlashCommandBuilder().setName("avatar").setDescription("Show a user's avatar.")
    .addUserOption(o => o.setName("user").setDescription("User to view")),
  new SlashCommandBuilder().setName("serverinfo").setDescription("Show information about this server."),
  new SlashCommandBuilder().setName("userinfo").setDescription("Show information about a user.")
    .addUserOption(o => o.setName("user").setDescription("User to view")),
  new SlashCommandBuilder().setName("clear").setDescription("Delete recent messages (moderators).")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName("amount").setDescription("Number of messages (1–100)").setRequired(true).setMinValue(1).setMaxValue(100)),
  new SlashCommandBuilder().setName("kick").setDescription("Kick a member (moderators).")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName("user").setDescription("Member to kick").setRequired(true))
    .addStringOption(o => o.setName("reason").setDescription("Reason")),
  new SlashCommandBuilder().setName("ban").setDescription("Ban a member (moderators).")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName("user").setDescription("Member to ban").setRequired(true))
    .addStringOption(o => o.setName("reason").setDescription("Reason")),
  new SlashCommandBuilder().setName("timeout").setDescription("Timeout a member (moderators).")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName("user").setDescription("Member to timeout").setRequired(true))
    .addIntegerOption(o => o.setName("minutes").setDescription("Duration in minutes (1–40320)").setRequired(true).setMinValue(1).setMaxValue(40320))
    .addStringOption(o => o.setName("reason").setDescription("Reason"))
].map(c => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const rest = new REST({ version: "10" }).setToken(token);

client.once("ready", async () => {
  console.log(`Shadow Bot online as ${client.user.tag}`);
  try {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log("Slash commands registered globally.");
  } catch (error) {
    console.error("Command registration failed:", error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const { commandName } = interaction;
  try {
    if (commandName === "ping") {
      return interaction.reply({ content: `🏓 Pong! ${client.ws.ping}ms`, ephemeral: true });
    }
    if (commandName === "help") {
      const embed = new EmbedBuilder().setColor(0x8b5cf6).setTitle("🌑 Shadow Bot — Commands")
        .setDescription("A chill multi-purpose bot.")
        .addFields(
          { name: "✨ Fun", value: "`/8ball`, `/roll`, `/avatar`", inline: true },
          { name: "ℹ️ Info", value: "`/ping`, `/serverinfo`, `/userinfo`", inline: true },
          { name: "🛡️ Moderation", value: "`/clear`, `/kick`, `/ban`, `/timeout`", inline: true }
        ).setFooter({ text: "Shadow Bot • Made for chill communities" });
      return interaction.reply({ embeds: [embed] });
    }
    if (commandName === "8ball") {
      const answers = ["Yes, definitely ✨", "It looks promising 🌙", "Ask again later.", "Not likely.", "The vibes say yes.", "I can't tell right now."];
      return interaction.reply(`🎱 ${answers[Math.floor(Math.random() * answers.length)]}`);
    }
    if (commandName === "roll") {
      const sides = interaction.options.getInteger("sides") || 6;
      return interaction.reply(`🎲 You rolled **${Math.floor(Math.random() * sides) + 1}** (d${sides})`);
    }
    if (commandName === "avatar") {
      const user = interaction.options.getUser("user") || interaction.user;
      const embed = new EmbedBuilder().setColor(0x8b5cf6).setTitle(`${user.username}'s Avatar`).setImage(user.displayAvatarURL({ size: 1024 }));
      return interaction.reply({ embeds: [embed] });
    }
    if (commandName === "serverinfo") {
      const g = interaction.guild;
      const embed = new EmbedBuilder().setColor(0x8b5cf6).setTitle(`🌙 ${g.name}`)
        .addFields({ name: "Members", value: String(g.memberCount), inline: true }, { name: "Created", value: `<t:${Math.floor(g.createdTimestamp / 1000)}:D>`, inline: true })
        .setThumbnail(g.iconURL({ size: 256 }));
      return interaction.reply({ embeds: [embed] });
    }
    if (commandName === "userinfo") {
      const user = interaction.options.getUser("user") || interaction.user;
      const embed = new EmbedBuilder().setColor(0x8b5cf6).setTitle(`👤 ${user.username}`)
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .addFields({ name: "User ID", value: user.id }, { name: "Account created", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>` });
      return interaction.reply({ embeds: [embed] });
    }
    if (commandName === "clear") {
      const amount = interaction.options.getInteger("amount");
      const deleted = await interaction.channel.bulkDelete(amount, true);
      return interaction.reply({ content: `🧹 Deleted ${deleted.size} messages (messages older than 14 days are skipped).`, ephemeral: true });
    }
    if (commandName === "kick" || commandName === "ban") {
      const user = interaction.options.getUser("user");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const member = await interaction.guild.members.fetch(user.id);
      if (!member.moderatable && commandName === "kick") return interaction.reply({ content: "I can't kick this member. Check my role position and permissions.", ephemeral: true });
      if (commandName === "kick") await member.kick(reason);
      else await interaction.guild.members.ban(user.id, { reason });
      return interaction.reply({ content: `✅ ${user.tag} was ${commandName === "kick" ? "kicked" : "banned"}. Reason: ${reason}`, ephemeral: true });
    }
    if (commandName === "timeout") {
      const user = interaction.options.getUser("user");
      const minutes = interaction.options.getInteger("minutes");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const member = await interaction.guild.members.fetch(user.id);
      if (!member.moderatable) return interaction.reply({ content: "I can't timeout this member. Check my role position and permissions.", ephemeral: true });
      await member.timeout(minutes * 60 * 1000, reason);
      return interaction.reply({ content: `🔇 ${user.tag} timed out for ${minutes} minute(s). Reason: ${reason}`, ephemeral: true });
    }
  } catch (error) {
    console.error(error);
    const message = "Something went wrong. Check my permissions and role position.";
    if (interaction.replied || interaction.deferred) return interaction.followUp({ content: message, ephemeral: true });
    return interaction.reply({ content: message, ephemeral: true });
  }
});

client.login(token);
