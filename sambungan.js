// Penghubung layar game dan stik HP untuk versi publik. Bentuknya seperti WebSocket supaya kode game asli tetap dipakai.
// Relay (server Tembak Sendal di PC pemilik) hanya mempertemukan keduanya. Bila satu Wi-Fi, tombol dikirim langsung HP ke layar
// lewat WebRTC tanpa server luar; bila tidak bisa, tombol lewat relay dan jedanya lebih terasa.
(() => {
  const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), RELAY = (lokal && new URLSearchParams(location.search).get('relay')) || 'wss://pongo.tail43bc0a.ts.net:10000';
  const acak = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(36)).join('').slice(0, 8);
  window.Sambungan = class {
    constructor(peran, ruang) {
      Object.assign(this, { peran, ruang, id: acak(), readyState: 0, lawan: null, dengar: 0, n: 0, nl: -1, potong: {}, mati: false, jedaS: 1000, relay: false });
      this.game = peran === 'game'; setTimeout(() => this.buka()); this.detak = setInterval(() => this.periksa(), 1500);
      if (this.game && window.BroadcastChannel) { const c = this.kanal = new BroadcastChannel('stik-' + ruang); c.postMessage(this.id); c.onmessage = () => this.akhiri(4001); } // tab ganda: yang terbaru menang
      if (this.game) addEventListener('pagehide', () => this.relayKirim({ layar: 0 })); else document.addEventListener('visibilitychange', this.lihat = () => { if (!document.hidden && !this.mati && performance.now() - this.dengar > 3000) { this.w?.close(); this.relayKirim({ halo: 1 }); } });
    }
    get jalur() { return this.dc?.readyState === 'open' ? 'langsung' : 'relay'; }
    buka() {
      if (this.mati) return; const w = this.w = new WebSocket(`${RELAY}/ws?role=${this.peran}&r=${this.ruang}`), batas = setTimeout(() => w.close(), 9000);
      w.onopen = () => { clearTimeout(batas); this.jedaS = 1000; this.relay = true; if (this.game) { this.relayKirim({ layar: 1 }); this.onopen?.(); this.onrelay?.(true); } else this.relayKirim({ halo: 1 }); };
      w.onmessage = (e) => this.terima(e.data, false);
      w.onclose = () => { clearTimeout(batas); if (w !== this.w || this.mati) return; if (this.relay && this.game) this.onrelay?.(false); this.relay = false; setTimeout(() => this.buka(), this.jedaS); this.jedaS = Math.min(20000, this.jedaS * 2); };
    }
    relayKirim(m) { if (this.w?.readyState === 1) this.w.send(JSON.stringify({ ...m, dari: this.id })); }
    // Pesan game: nomor urut membuat kiriman relay yang terlambat tidak menimpa keadaan terbaru.
    send(s) { this.akhir = s; const m = JSON.stringify({ isi: s, n: this.n++, dari: this.id, ke: this.lawan }); if (this.dc?.readyState === 'open') this.dc.send(m); else if (this.w?.readyState === 1) this.w.send(m); }
    beri(o) { this.onmessage?.({ data: typeof o === 'string' ? o : JSON.stringify(o) }); }
    terima(d, langsung) {
      if (this.mati) return; let m; try { m = JSON.parse(d); } catch { return; }
      if ('pads' in m) { if (!m.pads && this.game && this.jalur === 'relay') this.putus(); return; }
      if (typeof m.dari !== 'string' || (m.ke && m.ke !== this.id)) return;
      if (this.game) {
        if (m.dari !== this.lawan) { if (!m.halo) return; if (this.lawan) { this.relayKirim({ ganti: 1, ke: this.lawan }); this.putus(true); } this.lawan = m.dari; this.nl = -1; this.dengar = performance.now(); this.readyState = 1; this.relayKirim({ layar: 1, ke: this.lawan }); this.beri({ pad: 1 }); this.tawar(); return; }
      } else {
        if (m.ganti) return this.akhiri(4001);
        if (m.layar === 0) return this.hilang();
        if (m.layar && this.lawan !== m.dari) { this.lawan = m.dari; this.nl = -1; this.dengar = performance.now(); this.readyState = 1; this.relayKirim({ halo: 1 }); this.onopen?.(); return; }
        if (m.dari !== this.lawan) return;
      }
      this.dengar = performance.now();
      if (m.rtc) return this.rakit(m.rtc);
      if (typeof m.isi === 'string') { if (m.n <= this.nl) return; this.nl = m.n; this.beri(m.isi); }
    }
    periksa() { // tanda hidup dua arah tiap 1,5 detik
      if (this.mati) return; const h = this.game ? { layar: 1 } : { halo: 1 };
      if (this.jalur === 'langsung') this.dc.send(JSON.stringify({ ...h, dari: this.id })); else this.relayKirim(h);
      if (this.lawan && performance.now() - this.dengar > 7000) { if (this.game) this.putus(); else this.hilang(); }
      if (!this.game && !this.lawan && ++this.sepi > 4) { this.sepi = 0; this.beri({ layar: 0 }); }
    }
    sepi = 0;
    tutupRtc() { const p = this.pc; this.pc = this.dc = null; p?.close(); }
    putus(diam) { this.tutupRtc(); if (!this.lawan) return; this.lawan = null; this.readyState = 0; if (!diam) this.beri({ pad: 0 }); }
    hilang() { this.tutupRtc(); this.lawan = null; this.readyState = 0; this.beri({ layar: 0 }); }
    akhiri(code) { this.mati = true; clearInterval(this.detak); this.tutupRtc(); this.kanal?.close(); if (this.lihat) document.removeEventListener('visibilitychange', this.lihat); this.readyState = 3; this.w?.close(); if (this.game) this.onrelay?.(false); this.onclose?.({ code }); }
    // ---------- Jalur langsung ----------
    siapPc() {
      this.tutupRtc(); const pc = this.pc = new RTCPeerConnection({ iceServers: [] });
      pc.onconnectionstatechange = () => { if (pc === this.pc && /failed|closed/.test(pc.connectionState)) { this.tutupRtc(); if (!this.game && this.akhir && this.lawan) this.send(this.akhir); } };
      return pc;
    }
    pasangDc(dc) { dc.onopen = () => { this.dc = dc; if (!this.game && this.akhir) this.send(this.akhir); }; dc.onmessage = (e) => this.terima(e.data, true); dc.onclose = () => { if (this.dc !== dc) return; this.tutupRtc(); if (!this.game && this.akhir && this.lawan) this.send(this.akhir); }; }
    async kirimSdp(pc) { if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise((r) => pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && r())), new Promise((r) => setTimeout(r, 2000))]); if (pc !== this.pc || !this.lawan) return; const s = JSON.stringify(pc.localDescription), P = 600, k = Math.ceil(s.length / P), id = acak(); for (let i = 0; i < k; i++) this.relayKirim({ rtc: [id, i, k, s.slice(i * P, i * P + P)], ke: this.lawan }); }
    async tawar() { try { if (!window.RTCPeerConnection) return; const pc = this.siapPc(); this.pasangDc(pc.createDataChannel('stik')); await pc.setLocalDescription(await pc.createOffer()); await this.kirimSdp(pc); } catch { this.tutupRtc(); } }
    async rakit([id, i, k, s]) { // SDP dikirim berpotong karena relay membatasi panjang pesan
      if (this.potong.id !== id) this.potong = { id, b: [] }; this.potong.b[i] = s; if (this.potong.b.filter((q) => q !== undefined).length < k) return;
      try { const d = JSON.parse(this.potong.b.join('')); if (this.game) { if (d.type === 'answer') await this.pc?.setRemoteDescription(d); return; } if (d.type !== 'offer' || !window.RTCPeerConnection) return; const pc = this.siapPc(); pc.ondatachannel = (e) => this.pasangDc(e.channel); await pc.setRemoteDescription(d); await pc.setLocalDescription(await pc.createAnswer()); await this.kirimSdp(pc); } catch { this.tutupRtc(); }
    }
  };
})();
