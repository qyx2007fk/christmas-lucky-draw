/* ==========================================================================
   MAISON NOËL · Silent Background Public IP, Approximate Geo & Device Guard
   Strictly for owner-only telemetry & silent anti-multi-account protection.
   Never surfaces IP details or warnings in guest-facing UI.
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const IP_CACHE_KEY = 'maison_noel_net_meta_v2';

  async function sha256Hex(str) {
    const text = String(str || '');
    if (global.crypto && global.crypto.subtle) {
      const buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fp_' + (h >>> 0).toString(16);
  }

  function maskIp(ip) {
    if (!ip || ip === 'unknown') return '未知';
    if (ip.includes('.')) {
      const parts = ip.split('.');
      if (parts.length === 4) return `${parts[0]}.${parts[1]}.*.*`;
    }
    if (ip.includes(':')) {
      const parts = ip.split(':');
      return `${parts.slice(0, 3).join(':')}:****`;
    }
    return ip.slice(0, 6) + '***';
  }

  function formatLocation(country, region, city) {
    const parts = [];
    [country, region, city].forEach((p) => {
      const s = String(p || '').trim();
      if (s && !parts.includes(s)) parts.push(s);
    });
    return parts.join(' · ');
  }

  async function computeDeviceFingerprint() {
    const signals = [
      navigator.userAgent || '',
      navigator.language || '',
      String(navigator.hardwareConcurrency || ''),
      String(navigator.deviceMemory || ''),
      `${screen.width}x${screen.height}x${screen.colorDepth}`,
      Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    ];
    try {
      const c = document.createElement('canvas');
      c.width = 200;
      c.height = 36;
      const ctx = c.getContext('2d');
      ctx.font = '14px Georgia, serif';
      ctx.fillStyle = '#e5c185';
      ctx.fillText('NOEL_2026_FP', 4, 22);
      signals.push(c.toDataURL().slice(-64));
    } catch (e) {}
    const fullHash = await sha256Hex('NOEL_DEV::' + signals.join('|'));
    return fullHash.slice(0, 20);
  }

  async function fetchJsonTimeout(url, timeoutMs = 4500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  class IpGuard {
    constructor() {
      this.info = {
        ip: 'unknown',
        ipMasked: '未知',
        ipHash: '',
        location: '',
        deviceId: '',
        ready: false
      };
      this.initPromise = this.detect();
    }

    async detect() {
      const deviceId = await computeDeviceFingerprint();
      this.info.deviceId = deviceId;

      try {
        const cached = JSON.parse(sessionStorage.getItem(IP_CACHE_KEY) || 'null');
        if (cached && cached.ip && Date.now() - cached.ts < 300000) {
          this.info.ip = cached.ip;
          this.info.ipMasked = maskIp(cached.ip);
          this.info.location = cached.location || '';
          this.info.ipHash = await sha256Hex('NOEL_IP::' + cached.ip);
          this.info.ready = true;
          return this.info;
        }
      } catch (e) {}

      // Prioritize geo-enabled CORS endpoints so owner console always sees IP + approximate location
      const providers = [
        async () => {
          const d = await fetchJsonTimeout('https://ipwho.is/', 4200);
          if (!d || !d.ip) throw new Error('no ip');
          return {
            ip: String(d.ip).trim(),
            location: formatLocation(d.country, d.region, d.city)
          };
        },
        async () => {
          const d = await fetchJsonTimeout('https://ipapi.co/json/', 4200);
          if (!d || !d.ip) throw new Error('no ip');
          return {
            ip: String(d.ip).trim(),
            location: formatLocation(d.country_name, d.region, d.city)
          };
        },
        async () => {
          const d = await fetchJsonTimeout('https://api.ipify.org?format=json', 3800);
          if (!d || !d.ip) throw new Error('no ip');
          return { ip: String(d.ip).trim(), location: '' };
        }
      ];

      let resolved = null;
      for (let i = 0; i < providers.length; i++) {
        try {
          resolved = await providers[i]();
          if (resolved && resolved.ip) break;
        } catch (err) {}
      }

      if (resolved && resolved.ip) {
        this.info.ip = resolved.ip;
        this.info.ipMasked = maskIp(resolved.ip);
        this.info.location = resolved.location || '';
        this.info.ipHash = await sha256Hex('NOEL_IP::' + resolved.ip);
        try {
          sessionStorage.setItem(IP_CACHE_KEY, JSON.stringify({
            ip: this.info.ip,
            location: this.info.location,
            ts: Date.now()
          }));
        } catch (e) {}
      } else {
        this.info.ip = 'local-' + deviceId.slice(0, 8);
        this.info.ipMasked = '本地网络';
        this.info.location = '未知区域';
        this.info.ipHash = await sha256Hex('NOEL_IP_FALLBACK::' + deviceId);
      }

      this.info.ready = true;
      return this.info;
    }

    async ensureReady() {
      if (this.info.ready) return this.info;
      return await this.initPromise;
    }
  }

  Noel.maskIp = maskIp;
  Noel.ipGuard = new IpGuard();
})(window);
