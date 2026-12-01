// PoloRank migration POLO-2026-11-30-02: sweetandgourmet.cl, pedido de Fabián el 2026-11-30: priorizar "pastelería en", "cafetería en"
// (todas las ciudades de Sweet) y "restaurantes en" Villarrica y Pucón, con la frase completa ("creo mejor tener la frase completa").
// 1) Quita las 6 palabras sin "en" y las de tortas/marca cargadas hoy por la migración 14 (solo si se agregaron el 2026-11-30).
// 2) Agrega 20 frases completas: pastelería en / cafetería en / tortas en (6 ciudades) y restaurantes en (2). Idempotente.
const DOMAIN = 'sweetandgourmet.cl';
const SITE = 'https://www.sweetandgourmet.cl';
const QUITAR = [
   'cafetería temuco', 'cafetería valdivia', 'cafetería villarrica',
   'pastelería temuco', 'pastelería valdivia', 'restaurant en villarrica',
   // tortas y marca: Fabián pidió sacarlas ("tortas en" por ciudad en su lugar)
   'torta de matrimonio', 'torta de novios', 'tortas personalizadas', 'tortas temuco', 'tortas valdivia',
   'sweet and gourmet', 'sweet villarrica',
];
const CIUDADES = [
   ['villarrica', 'sweet-villarrica'], ['pucón', 'sweet-pucon'], ['temuco', 'sweet-temuco'],
   ['valdivia', 'sweet-valdivia'], ['licán ray', 'sweet-lican-ray'], ['lautaro', 'sweet-lautaro'],
];
const KEYWORDS = [
   ...CIUDADES.map(([c, h]) => [`pastelería en ${c}`, `${SITE}/pages/${h}`, 'pastelería']),
   ...CIUDADES.map(([c, h]) => [`cafetería en ${c}`, `${SITE}/pages/${h}`, 'cafetería']),
   ...CIUDADES.map(([c, h]) => [`tortas en ${c}`, `${SITE}/pages/${h}`, 'tortas']),
   ['restaurantes en villarrica', `${SITE}/pages/restaurante`, 'restaurante'],
   ['restaurantes en pucón', `${SITE}/pages/sweet-pucon`, 'restaurante'],
];
const KEYWORD_SQL = 'INSERT INTO keyword (keyword, device, country, city, domain, lastUpdated, added, position, history, url, tags, '
   + "sticky, updating, target_url, lastUpdateError) VALUES (?,?,?,?,?,?,?,0,?,?,?,0,0,?,'false')";
const HOY_SQL = "SELECT ID FROM keyword WHERE domain = ? AND keyword = ? AND device = 'desktop' AND country = 'CL' "
   + "AND added >= '2026-11-30'";
const EXISTS_SQL = 'SELECT ID FROM keyword WHERE domain = ? AND keyword = ? AND device = ? AND country = ?';

module.exports = {
   up: (queryInterface) => queryInterface.sequelize.transaction(async (t) => {
      const q = (sql, replacements) => queryInterface.sequelize.query(sql, { replacements, transaction: t });
      const now = new Date().toJSON();
      let quitadas = 0; let added = 0;
      for (const kw of QUITAR) {
         // eslint-disable-next-line no-await-in-loop
         const [rows] = await q(HOY_SQL, [DOMAIN, kw]);
         for (const r of rows) {
            // eslint-disable-next-line no-await-in-loop
            await q('DELETE FROM keyword WHERE ID = ?', [r.ID]); quitadas += 1;
         }
      }
      for (const [keyword, target, tag] of KEYWORDS) {
         // eslint-disable-next-line no-await-in-loop
         const [ex] = await q(EXISTS_SQL, [DOMAIN, keyword, 'desktop', 'CL']);
         if (!ex.length) {
            // eslint-disable-next-line no-await-in-loop
            await q(KEYWORD_SQL, [keyword, 'desktop', 'CL', '', DOMAIN, now, now, '{}', '', JSON.stringify([tag]), target]);
            added += 1;
         }
      }
      console.log(`[MIGRACIÓN] sweetandgourmet.cl: ${quitadas} reemplazadas, ${added} frases completas nuevas (Chile, escritorio)`);
   }),
   down: async () => { console.log('[MIGRACIÓN] La reversa no borra palabras: se eliminan desde el panel.'); },
};
