// Developed by LivingYuji
// cline — jail: keep jailed people jailed (rejoin), protect new channels, release when time is up.

const { Events } = require('discord.js');
const J = require('../services/jail');

let expiryTimer = null;
let inFlightExpiry = null;
let stopped = false;
let boundClient = null;
let memberAddHandler = null;
let channelCreateHandler = null;
let readyHandler = null;

function detachListeners() {
    if (expiryTimer) {
        clearInterval(expiryTimer);
        expiryTimer = null;
    }
    if (boundClient) {
        if (memberAddHandler) boundClient.off(Events.GuildMemberAdd, memberAddHandler);
        if (channelCreateHandler) boundClient.off(Events.ChannelCreate, channelCreateHandler);
        if (readyHandler) boundClient.off(Events.ClientReady, readyHandler);
        boundClient = null;
        memberAddHandler = null;
        channelCreateHandler = null;
        readyHandler = null;
    }
}

async function stop() {
    stopped = true;
    detachListeners();
    if (inFlightExpiry) {
        try { await inFlightExpiry; } catch (e) {
            console.error('[jail] expiry during shutdown:', e?.message ?? String(e));
        }
    }
}

module.exports = {
    name: 'jailEvents',
    stop,

    async init(client) {
        await stop();
        stopped = false;
        boundClient = client;

        memberAddHandler = (member) => J.reapply(member).catch((e) => console.error('[jail] rejoin:', e.message));
        channelCreateHandler = (channel) => J.protectChannel(channel).catch(() => {});

        client.on(Events.GuildMemberAdd, memberAddHandler);
        client.on(Events.ChannelCreate, channelCreateHandler);

        const tick = () => {
            if (stopped || client?.destroyed) return Promise.resolve();
            if (inFlightExpiry) return inFlightExpiry;
            inFlightExpiry = J.expire(client)
                .catch((e) => {
                    if (/connection manager was closed/i.test(e?.message || '')) {
                        stopped = true;
                        detachListeners();
                        return;
                    }
                    console.error('[jail] expiry:', e.message);
                })
                .finally(() => { inFlightExpiry = null; });
            return inFlightExpiry;
        };

        readyHandler = () => {
            if (stopped) return;
            if (expiryTimer) clearInterval(expiryTimer);
            tick();
            expiryTimer = setInterval(tick, 30000);
            expiryTimer.unref?.();
        };

        client.once(Events.ClientReady, readyHandler);
    },
};
