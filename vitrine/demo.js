// Vitrine de présentation : chargé AVANT app.js, seulement dans la copie de vitrine/dist (jamais sur le vrai site).
// Le cadre de l'artefact refuse confirm() et alert() : la démo achète et supprime sans demander.
window.confirm = () => true;
window.alert = () => {};
// une sauvegarde minimale évite le tutoriel ; vitrine.js la remplit ensuite (tout débloqué)
try { if (!localStorage.getItem('jardin')) localStorage.setItem('jardin', JSON.stringify({ version: 1 })); } catch { /* pas de stockage : la démo vit en mémoire */ }
