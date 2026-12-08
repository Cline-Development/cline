// Developed by LivingYuji
const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  EmbedBuilder,
  ActionRowBuilder,
  ChannelSelectMenuBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
} = require('discord.js');
const AutoTranslate = require('../../database/schemas/AutoTranslate');
const { LANGUAGES } = require('../../services/autoTranslate');

const SOURCE_OPTIONS = Object.entries(LANGUAGES).map(([value, label]) => ({ label, value }));
const TARGET_OPTIONS = Object.entries(LANGUAGES)
  .filter(([k]) => k !== 'auto')
  .map(([value, label]) => ({ label, value }));

function buildPanel(state, disabled = false) {
  const embed = new EmbedBuilder()
    .setColor(state.enabled ? 0x57F287 : 0x5865F2)
    .setTitle('Cline Auto Translate')
    .setDescription(
      'Configure automatic message translation for your server. Select a channel, choose your source and target languages, and manage translation settings from this panel.'
    )
    .addFields(
      { name: 'Selected Channel', value: state.channelId ? `<#${state.channelId}>` : 'Not selected', inline: true },
      { name: 'Source Language', value: LANGUAGES[state.sourceLang] || state.sourceLang || 'Auto Detect', inline: true },
      { name: 'Target Language', value: LANGUAGES[state.targetLang] || state.targetLang || 'Not selected', inline: true },
      { name: 'Translation Status', value: state.enabled ? 'Enabled' : 'Disabled', inline: true }
    )
    .setFooter({ text: 'Clien | Developed by Clien Development' });

  const channelRow = new ActionRowBuilder().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId('at_channel')
      .setPlaceholder('Select a text channel')
      .setChannelTypes(ChannelType.GuildText)
      .setMaxValues(1)
      .setDisabled(disabled)
  );

  const sourceRow = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('at_source')
      .setPlaceholder(`Source: ${LANGUAGES[state.sourceLang] || 'Auto Detect'}`)
      .addOptions(SOURCE_OPTIONS)
      .setDisabled(disabled)
  );

  const targetRow = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('at_target')
      .setPlaceholder(`Target: ${LANGUAGES[state.targetLang] || 'Select target language'}`)
      .addOptions(TARGET_OPTIONS)
      .setDisabled(disabled)
  );

  const btnRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('at_enable')
      .setLabel('Enable Translation')
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled || state.enabled),
    new ButtonBuilder()
      .setCustomId('at_disable')
      .setLabel('Disable Translation')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled || !state.enabled),
    new ButtonBuilder()
      .setCustomId('at_save')
      .setLabel('Save Configuration')
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled)
  );

  return { embeds: [embed], components: [channelRow, sourceRow, targetRow, btnRow] };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autotranslate')
    .setDescription('Open the Cline Auto Translate configuration panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.reply({
        content: 'You need **Manage Channels** permission to configure Auto Translate.',
        flags: MessageFlags.Ephemeral,
      });
    }

    const existing = await AutoTranslate.findOne({ where: { guildId: interaction.guildId } }).catch(() => null);
    const state = {
      channelId: existing?.channelId || null,
      sourceLang: existing?.sourceLang || 'auto',
      targetLang: existing?.targetLang || 'en',
      enabled: existing ? Boolean(existing.enabled) : true,
    };

    const reply = await interaction.reply({
      ...buildPanel(state),
      flags: MessageFlags.Ephemeral,
      fetchReply: true,
    });

    const collector = reply.createMessageComponentCollector({ time: 300_000 });

    collector.on('collect', async (i) => {
      if (i.user.id !== interaction.user.id && !i.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        return i.reply({ content: 'Only the panel opener or an Administrator can use this panel.', flags: MessageFlags.Ephemeral });
      }

      if (i.customId === 'at_channel') {
        const chId = i.values[0];
        const ch = interaction.guild.channels.cache.get(chId);
        const me = interaction.guild.members.me;
        if (ch && me && !ch.permissionsFor(me)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])) {
          return i.reply({ content: `I do not have permission to view and send messages in <#${chId}>.`, flags: MessageFlags.Ephemeral });
        }
        state.channelId = chId;
        const saved = await AutoTranslate.findOne({ where: { guildId: interaction.guildId, channelId: chId } }).catch(() => null);
        if (saved) {
          state.sourceLang = saved.sourceLang;
          state.targetLang = saved.targetLang;
          state.enabled = Boolean(saved.enabled);
        }
        return i.update(buildPanel(state));
      }

      if (i.customId === 'at_source') {
        const next = i.values[0];
        if (next !== 'auto' && next === state.targetLang) {
          return i.reply({ content: 'Source and target languages cannot be the same.', flags: MessageFlags.Ephemeral });
        }
        state.sourceLang = next;
        return i.update(buildPanel(state));
      }

      if (i.customId === 'at_target') {
        const next = i.values[0];
        if (state.sourceLang !== 'auto' && next === state.sourceLang) {
          return i.reply({ content: 'Source and target languages cannot be the same.', flags: MessageFlags.Ephemeral });
        }
        state.targetLang = next;
        return i.update(buildPanel(state));
      }

      if (i.customId === 'at_enable') {
        state.enabled = true;
        return i.update(buildPanel(state));
      }

      if (i.customId === 'at_disable') {
        state.enabled = false;
        return i.update(buildPanel(state));
      }

      if (i.customId === 'at_save') {
        if (!state.channelId || !state.targetLang) {
          return i.reply({ content: 'Please select both a channel and a target language before saving.', flags: MessageFlags.Ephemeral });
        }
        if (state.sourceLang !== 'auto' && state.sourceLang === state.targetLang) {
          return i.reply({ content: 'Source and target languages cannot be the same.', flags: MessageFlags.Ephemeral });
        }
        try {
          await AutoTranslate.upsert({
            guildId: interaction.guildId,
            channelId: state.channelId,
            sourceLang: state.sourceLang,
            targetLang: state.targetLang,
            enabled: state.enabled,
            createdBy: interaction.user.id,
          });
          await i.update(buildPanel(state));
          return i.followUp({
            content: `Saved Auto Translate configuration for <#${state.channelId}> (${LANGUAGES[state.sourceLang]} -> ${LANGUAGES[state.targetLang]}, ${state.enabled ? 'Enabled' : 'Disabled'}).`,
            flags: MessageFlags.Ephemeral,
          });
        } catch (err) {
          return i.reply({ content: `Failed to save configuration: ${err.message}`, flags: MessageFlags.Ephemeral });
        }
      }
    });

    collector.on('end', () => {
      interaction.editReply(buildPanel(state, true)).catch(() => {});
    });
  },
};
