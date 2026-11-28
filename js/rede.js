/* Salas em tempo real para o duelo contra um amigo, pelo serviço Realtime do Supabase (WebSocket).
   As mensagens são apenas repassadas entre os aparelhos da mesma sala: nada é gravado no banco. */
(function () {
  'use strict';

  const BL = window.BL;
  const BATIDA = 25000;

  /* Resolve com a sala já conectada: { codigo, enviar(mensagem), fechar(), aoReceber, aoCair }. */
  function entrar(codigo) {
    return new Promise((resolver, falhar) => {
      const { url, chave } = BL.conta.servidor;
      let soquete;
      try {
        soquete = new WebSocket(url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + chave + '&vsn=1.0.0');
      } catch (e) {
        falhar(new Error('Este navegador não permite a conexão em tempo real.'));
        return;
      }
      const topico = 'realtime:brunnolingo-duelo-' + codigo;
      let serie = 0, batida = 0, conectada = false, encerrada = false;
      const mandar = (topic, event, payload) => {
        if (soquete.readyState !== 1) return;
        const ref = String(++serie);
        soquete.send(JSON.stringify({ topic, event, payload, ref, join_ref: topic === topico ? '1' : undefined }));
      };
      const sala = {
        codigo, aoReceber: null, aoCair: null,
        enviar(mensagem) { if (!encerrada) mandar(topico, 'broadcast', { type: 'broadcast', event: 'm', payload: mensagem }); },
        fechar() {
          if (encerrada) return;
          encerrada = true;
          clearInterval(batida);
          mandar(topico, 'phx_leave', {});
          soquete.close();
        }
      };
      const desistir = () => {
        clearTimeout(limite);
        clearInterval(batida);
        if (encerrada) return;
        encerrada = true;
        soquete.close();
        if (!conectada) falhar(new Error('Não foi possível conectar. Verifique a internet e tente novamente.'));
        else if (sala.aoCair) sala.aoCair();
      };
      const limite = setTimeout(desistir, 10000);
      soquete.onopen = () => {
        mandar(topico, 'phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } });
        batida = setInterval(() => mandar('phoenix', 'heartbeat', {}), BATIDA);
      };
      soquete.onmessage = (ev) => {
        let m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (!m || m.topic !== topico) return;
        if (m.event === 'phx_reply' && !conectada) {
          if (!m.payload || m.payload.status !== 'ok') { desistir(); return; }
          conectada = true;
          clearTimeout(limite);
          resolver(sala);
        } else if (m.event === 'broadcast' && m.payload && m.payload.event === 'm') {
          const dados = m.payload.payload;
          if (sala.aoReceber && dados && typeof dados === 'object') sala.aoReceber(dados);
        } else if (m.event === 'phx_error' || m.event === 'phx_close') desistir();
      };
      soquete.onerror = desistir;
      soquete.onclose = desistir;
    });
  }

  BL.rede = { entrar };
})();
