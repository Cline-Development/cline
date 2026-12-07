// Developed by Cline Development
// module : presence (owner-only)

const { EmbedBuilder } = require('discord.js');
const config = require('../../../settings');
const presence = require('../../../services/presence');

const FOOTER = { text: 'Cline | Developed by Cline Development' };
const COLOR_OK = 0x57F287;
const COLOR_ERR = 0xED4245;
const COLOR_INFO = 0x5865F2;

const okEmbed = (title, desc) =>
  new EmbedBuilder().setColor(COLOR_OK).setTitle(title).setDescription(desc).setFooter(FOOTER);

const errEmbed = (desc) =>
  new EmbedBuilder().setColor(COLOR_ERR).setTitle('Presence Error').setDescription(desc).setFooter(FOOTER);

module.exports = {
  name: 'presence',
  description: 'Manage Cline bot presence, activity types, status, and rotation',
  category: 'presence',
  ownerOnly: true,

  async execute(message, args) {
    if (message.author.id !== config.OWNER_ID) return;

    const sub = (args[0] || '').toLowerCase();

    if (!sub) {
      const state = presence.loadState();
      const activityText = state.type ? `${state.type}: \`${presence.fill(state.text)}\`` : 'None (cleared)';
      const rot = state.rotation;
      const embed = new EmbedBuilder()
        .setColor(COLOR_INFO)
        .setTitle('Cline Presence Settings')
        .addFields(
          { name: 'Status', value: `\`${state.status}\``, inline: true },
          { name: 'Activity', value: activityText, inline: true },
          { name: 'Rotation', value: rot.enabled ? `On (${rot.intervalSeconds}s, ${rot.items.length} items)` : `Off (${rot.items.length} items)`, inline: true }
        )
        .setFooter(FOOTER);
      return message.reply({ embeds: [embed] });
    }

    if (['playing', 'watching', 'listening', 'competing'].includes(sub)) {
      const text = args.slice(1).join(' ').trim();
      const res = presence.setActivity(message.client, sub, text);
      if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
      return message.reply({ embeds: [okEmbed('Activity Updated', `Set **${sub}** to \`${presence.fill(text)}\`.\nRotation has been paused.`)] });
    }

    if (sub === 'custom') {
      const text = args.slice(1).join(' ').trim();
      if (text.toLowerCase() === 'clear') {
        const res = presence.clearCustomStatus(message.client);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Custom Status Cleared', 'Cleared the bot activity.')] });
      }
      const res = presence.setActivity(message.client, 'custom', text);
      if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
      return message.reply({ embeds: [okEmbed('Custom Status Updated', `Set custom status to \`${presence.fill(text)}\`.\nRotation has been paused.`)] });
    }

    if (sub === 'status') {
      const res = presence.setStatus(message.client, args[1]);
      if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
      return message.reply({ embeds: [okEmbed('Status Updated', `Bot status set to \`${res.state.status}\`.`)] });
    }

    if (sub === 'reset') {
      const res = presence.resetPresence(message.client);
      if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
      return message.reply({ embeds: [okEmbed('Presence Reset', `Restored default status (\`${res.state.status}\`) and activity (\`${presence.fill(res.state.text)}\`).`)] });
    }

    if (sub === 'rotation') {
      const action = (args[1] || '').toLowerCase();
      if (action === 'on') {
        const res = presence.toggleRotation(message.client, true);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Rotation Enabled', `Rotating ${res.state.rotation.items.length} items every ${res.state.rotation.intervalSeconds}s.`)] });
      }
      if (action === 'off') {
        const res = presence.toggleRotation(message.client, false);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Rotation Disabled', 'Stopped presence rotation.')] });
      }
      if (action === 'add') {
        const type = args[2];
        const text = args.slice(3).join(' ').trim();
        const res = presence.addRotationItem(type, text);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Rotation Item Added', `Added **${type.toLowerCase()}**: \`${text}\` (total: ${res.state.rotation.items.length}).`)] });
      }
      if (action === 'remove') {
        const res = presence.removeRotationItem(args[2]);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Rotation Item Removed', `Removed **${res.removed.type}**: \`${res.removed.text}\`.`)] });
      }
      if (action === 'list') {
        const state = presence.loadState();
        const items = state.rotation.items;
        const desc = items.length
          ? items.map((it, i) => `**${i + 1}.** [${it.type}] ${it.text}`).join('\n')
          : 'No rotation items configured.';
        return message.reply({
          embeds: [new EmbedBuilder().setColor(COLOR_INFO).setTitle(`Presence Rotation (${state.rotation.enabled ? 'On' : 'Off'} · ${state.rotation.intervalSeconds}s)`).setDescription(desc).setFooter(FOOTER)],
        });
      }
      if (action === 'interval') {
        const res = presence.setRotationInterval(message.client, args[2]);
        if (!res.ok) return message.reply({ embeds: [errEmbed(res.error)] });
        return message.reply({ embeds: [okEmbed('Rotation Interval Updated', `Interval set to ${res.state.rotation.intervalSeconds} seconds.`)] });
      }
      return message.reply({ embeds: [errEmbed('Usage: `presence rotation <on|off|add|remove|list|interval>`')] });
    }

    return message.reply({
      embeds: [errEmbed('Unknown subcommand. Use `presence`, `playing`, `watching`, `listening`, `competing`, `custom [clear]`, `status`, `reset`, or `rotation`.')],
    });
  },
};
