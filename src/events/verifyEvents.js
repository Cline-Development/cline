﻿// Developed by LivingYuji
// paw · verification + join DM events.
// join    Unverified role + captcha ping, then the join DM
// leave   forget a pending member
// new channels are hidden from Unverified right away; a timer kicks members who never verify

const { Events } = require('discord.js');
const V = require('../services/verify');
const D = require('../services/joinDm');

let expiryTimer = null;
let inFlightExpiry = null;
let stopped = false;
let boundClient = null;
let memberAddHandler = null;
let memberRemoveHandler = null;
let channelCreateHandler = null;
let readyHandler = null;

async function stop() {
  stopped = true;
  if (expiryTimer) { clearInterval(expiryTimer); expiryTimer = null; }
  if (boundClient) {
    if (memberAddHandler) boundClient.off(Events.GuildMemberAdd, memberAddHandler);
    if (memberRemoveHandler) boundClient.off(Events.GuildMemberRemove, memberRemoveHandler);
    if (channelCreateHandler) boundClient.off(Events.ChannelCreate, channelCreateHandler);
    if (readyHandler) boundClient.off(Events.ClientReady, readyHandler);
    boundClient = null;
    memberAddHandler = null;
    memberRemoveHandler = null;
    channelCreateHandler = null;
    readyHandler = null;
  }
  if (inFlightExpiry) {
    try { await inFlightExpiry; } catch (e) {
      console.error('[verify] expiry during shutdown:', e?.message ?? String(e));
    }
  }
}

module.exports = {
  name: 'verifyEvents',
  stop,

  async init(client) {
    await stop();
    stopped = false;
    boundClient = client;

    memberAddHandler = async (member) => {
      if (stopped) return;
      await V.onJoin(member).catch((e) => console.error('[verify] join:', e.message));
      await D.onJoin(member).catch((e) => console.error('[joindm] join:', e.message));
    };
    memberRemoveHandler = (member) => V.onLeave(member);
    channelCreateHandler = (channel) => V.protectChannel(channel).catch(() => {});

    client.on(Events.GuildMemberAdd, memberAddHandler);
    client.on(Events.GuildMemberRemove, memberRemoveHandler);
    client.on(Events.ChannelCreate, channelCreateHandler);

    const tick = () => {
      if (stopped || client?.destroyed) return Promise.resolve();
      if (inFlightExpiry) return inFlightExpiry;
      inFlightExpiry = V.expire(client)
        .catch((e) => console.error('[verify] expiry:', e.message))
        .finally(() => { inFlightExpiry = null; });
      return inFlightExpiry;
    };
    readyHandler = () => {
      if (stopped) return;
      if (expiryTimer) clearInterval(expiryTimer);
      tick();
      expiryTimer = setInterval(tick, 60_000);
      expiryTimer.unref?.();
    };
    client.once(Events.ClientReady, readyHandler);
  },
};
