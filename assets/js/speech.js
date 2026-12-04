/* ComuniCA — Demonstrações de voz e feedback acessível. */
let timer;
const toast = document.getElementById('toast');
function notice(t) {
    toast.textContent = t;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 4200);
}
document.addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (!b)
        return;
    const t = b.dataset.say;
    notice('Mensagem: “' + t + '”');
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        notice('“' + t + '” · Áudio indisponível neste navegador.');
        return;
    }
    try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'pt-BR';
        const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().replace('_', '-') === 'pt-br');
        if (v)
            u.voice = v;
        u.onerror = e => {
            if (!['canceled', 'interrupted'].includes(e.error))
                notice('“' + t + '” · Não foi possível reproduzir o áudio.');
        };
        speechSynthesis.speak(u);
    }
    catch {
        notice('“' + t + '” · Áudio indisponível.');
    }
});
