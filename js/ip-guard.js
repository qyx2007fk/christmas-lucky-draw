/* ==========================================================================
   MAISON NOËL · Real Public IP Detector & Hardware Device Fingerprint Guard
   Multi-endpoint IP detection + masked privacy display + anti-multi-account hash
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const IP_CACHE_KEY = 'maison_noel_client_net_v1';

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
    if (!ip || ip === 'unknown') return '本地网络';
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
      c.width = 220;
      c.height = 40;
      const ctx = c.getContext('2d');
      ctx.textBaseline = 'top';
      ctx.font = '14px Georgia, serif';
      ctx.fillStyle = '#f4d68c';
      ctx.fillText('MAISON_NOEL_2026_✦', 4, 8);
      signals.push(c.toDataURL().slice(-64));
    } catch (e) {}

    try {
      const glCanvas = document.createElement('canvas');
      const gl = glCanvas.getContext('webgl') || glCanvas.getContext('experimental-webgl');
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          signals.push(String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''));
        }
      }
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
        ipMasked: '检测中…',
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

      // Try cached IP from sessionStorage first for fast UI, while refreshing fresh public IP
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

      // Multi-provider resilient public IP detection
      const providers = [
        async () => {
          const d = await fetchJsonTimeout('https://api.ipify.org?format=json', 3800);
          if (!d || !d.ip) throw new Error('no ip');
          return { ip: String(d.ip).trim(), location: '' };
        },
        async () => {
          const d = await fetchJsonTimeout('https://ipwho.is/', 4200);
          if (!d || !d.ip) throw new Error('no ip');
          const loc = [d.country, d.city].filter(Boolean).join(' · ');
          return { ip: String(d.ip).trim(), location: loc };
        },
        async () => {
          const d = await fetchJsonTimeout('https://api64.ipify.org?format=json', 4000);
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

      // Enrich city/country asynchronously if ipify succeeded without geo
      if (resolved && resolved.ip && !resolved.location) {
        fetchJsonTimeout(`https://ipwho.is/${encodeURIComponent(resolved.ip)}`, 3500)
          .then((geo) => {
            if (geo && (geo.country || geo.city)) {
              this.info.location = [geo.country, geo.city].filter(Boolean).join(' · ');
              try {
                sessionStorage.setItem(IP_CACHE_KEY, JSON.stringify({
                  ip: this.info.ip,
                  location: this.info.location,
                  ts: Date.now()
                }));
              } catch (e) {}
            }
          })
          .catch(() => {});
      }

      if (resolved && resolved.ip) {
        this.info.ip = resolved.ip;
        this.info.ipMasked = maskIp(resolved.ip);
        this.info.location = resolved.location || '';
        this.info.ipHash = await sha256Hex('NOEL_IP::' + resolved.ip);
        try {
          sessionStorage.setItem(IP_CACHE_KEY, JSON.stringify({
            ip: resolved.ip,
            location: this.info.location,
            ts: Date.now()
          }));
        } catch (e) {}
      } else {
        // Fallback: bind strictly to hardware fingerprint when offline / firewall blocks IP lookup
        this.info.ip = 'local-' + deviceId.slice(0, 8);
        this.info.ipMasked = '受限网络 (设备核验)';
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
