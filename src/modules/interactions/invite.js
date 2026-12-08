// Developed by LivingYuji
const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} = require('discord.js');
const config = require('../../settings');

const OFFICIAL_INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1579509300684918965&permissions=8&integration_type=0&scope=bot+applications.commands';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Invite Cline to your Discord server'),

  async execute(interaction) {
    const inviteUrl = OFFICIAL_INVITE_URL;

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('Invite Cline to Your Server')
      .setDescription('Want to use Cline in your own Discord server? Click the button below to invite Cline and get started.')
      .setFooter({ text: 'Developed & Maintained by Clien Development' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('Add Cline to Your Server')
        .setStyle(ButtonStyle.Link)
        .setURL(inviteUrl)
    );

    if (config.SUPPORT_SERVER) {
      row.addComponents(
        new ButtonBuilder()
          .setLabel('Support Server')
          .setStyle(ButtonStyle.Link)
          .setURL(config.SUPPORT_SERVER)
      );
    }

    return interaction.reply({
      embeds: [embed],
      components: [row],
      flags: MessageFlags.Ephemeral,
    });
  },
};
