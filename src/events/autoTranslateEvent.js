// Developed by LivingYuji
const { Events, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const AutoTranslate = require('../database/schemas/AutoTranslate');
const { LANGUAGES, isRateLimited, splitText, translateText } = require('../services/autoTranslate');

module.exports = {
  name: Events.MessageCreate,

  async execute(message) {
    if (!message.guild || message.author?.bot || message.webhookId) return;
    const content = String(message.content || '').trim();
    if (!content) return;

    const cfg = await AutoTranslate.findOne({ where: { channelId: message.channelId, enabled: true } }).catch(() => null);
    if (!cfg) return;
    if (isRateLimited(message.channelId)) return;

    const me = message.guild.members.me;
    if (me && !message.channel.permissionsFor(me)?.has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
      return;
    }

    try {
      const res = await translateText(content, cfg.sourceLang, cfg.targetLang);
      if (!res?.translated) return;
      if (res.detected === cfg.targetLang && res.translated.toLowerCase() === content.toLowerCase()) return;

      const chunks = splitText(res.translated, 1900);
      for (let i = 0; i < chunks.length; i++) {
        const embed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL?.() })
          .setDescription(chunks[i])
          .setFooter({
            text: `${LANGUAGES[res.detected] || res.detected} -> ${LANGUAGES[cfg.targetLang] || cfg.targetLang}`,
          });
        await message.channel.send({ embeds: [embed], allowedMentions: { parse: [] } });
      }
    } catch (err) {
      console.error('[autotranslate]', err?.message ?? String(err));
    }
  },
};
