/*
 Componente: ChatController/Router (Presentacion API)
 SRP: valida entrada y delega en servicio.
*/
const express = require('express');
const { getResponse } = require('../services/chatbotService');

const router = express.Router();
router.post('/', async (req, res, next) => {
  try {
    const { message, clientId } = req.body || {};
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'El mensaje es obligatorio.' });
    const reply = await getResponse(message, clientId || 'anon');
    return res.json({ response: reply });
  } catch (e) { return next(e); }
});
module.exports = router;

