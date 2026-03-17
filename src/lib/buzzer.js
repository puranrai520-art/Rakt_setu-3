// Web Audio API buzzer for SOS emergencies
let audioCtx = null;
let buzzerNodes = [];

function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

export function playEmergencyBuzzer() {
    const ctx = getAudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const pattern = [
        { freq: 880, start: 0, dur: 0.3 },
        { freq: 660, start: 0.35, dur: 0.15 },
        { freq: 880, start: 0.55, dur: 0.3 },
        { freq: 660, start: 0.9, dur: 0.15 },
        { freq: 1100, start: 1.1, dur: 0.5 },
    ];

    pattern.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        gain.gain.setValueAtTime(0.4, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + dur + 0.1);
        buzzerNodes.push(osc);
    });
}

export function playCriticalAlarm() {
    const ctx = getAudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    let t = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'square';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 1047 : 784, t);
        gain.gain.setValueAtTime(0.35, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.start(t);
        osc.stop(t + 0.2);
        t += 0.22;
        buzzerNodes.push(osc);
    }
}

export function playNotificationPop() {
    const ctx = getAudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    // Soft pleasant pop sound
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(830, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
    // Second pop
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1050, ctx.currentTime + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.3);
    gain2.gain.setValueAtTime(0.25, ctx.currentTime + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc2.start(ctx.currentTime + 0.15);
    osc2.stop(ctx.currentTime + 0.45);
}

export function stopBuzzer() {
    buzzerNodes.forEach(n => { try { n.stop(); } catch (_) { } });
    buzzerNodes = [];
}

export function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        return Notification.requestPermission();
    }
    return Promise.resolve(Notification.permission);
}

export function showBrowserNotification(title, body, onClick) {
    if ('Notification' in window && Notification.permission === 'granted') {
        const n = new Notification(title, {
            body,
            icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🩸</text></svg>",
            requireInteraction: true,
            tag: 'raktsetu-emergency',
        });
        if (onClick) n.onclick = onClick;
        return n;
    }
}