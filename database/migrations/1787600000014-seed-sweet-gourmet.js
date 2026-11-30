// PoloRank migration POLO-2026-11-30-01: palabras clave de sweetandgourmet.cl (Sweet & Gourmet, pastelería/cafetería/restaurante
// del sur de Chile), pedidas por Fabián el 2026-11-30 ("no quiero mil, las principales que traigan tráfico"; luego sumó pastelería). 16 palabras clave en
// Chile, escritorio (como Toledo y Lagos Henríquez), con URL objetivo; volúmenes Keyword Planner del 30-nov en
// Empresas/EMIGNIA/Clientes/Sweet/investigacion/MONITOREO-POSICIONES.md. Si el dominio no existe lo crea sin Visibilidad IA.
// Idempotente: no duplica.
const DOMAIN = 'sweetandgourmet.cl';
const SITE = 'https://www.sweetandgourmet.cl';
const KEYWORDS = [
   ['pan de pascua', `${SITE}/products/pan-de-pascua`, 'pan de pascua'],
   ['cafetería temuco', `${SITE}/pages/sweet-temuco`, 'temuco'],
   ['restaurantes en pucón', `${SITE}/pages/sweet-pucon`, 'pucón'],
   ['restaurant en villarrica', `${SITE}/pages/restaurante`, 'restaurante'],
   ['sweet and gourmet', `${SITE}/`, 'marca'],
   ['cafetería valdivia', `${SITE}/pages/sweet-valdivia`, 'valdivia'],
   ['torta de matrimonio', `${SITE}/pages/tortas-de-novios`, 'novios'],
   ['torta de novios', `${SITE}/pages/tortas-de-novios`, 'novios'],
   ['cafetería villarrica', `${SITE}/pages/sweet-villarrica`, 'villarrica'],
   ['tortas personalizadas', `${SITE}/pages/pasteleria`, 'pastelería'],
   ['sweet villarrica', `${SITE}/pages/sweet-villarrica`, 'marca'],
   ['tortas temuco', `${SITE}/pages/sweet-temuco`, 'temuco'],
   ['tortas valdivia', `${SITE}/pages/sweet-valdivia`, 'valdivia'],
   ['pastelería temuco', `${SITE}/pages/sweet-temuco`, 'pastelería'],
   ['pastelería valdivia', `${SITE}/pages/sweet-valdivia`, 'pastelería'],
   ['pastelería en villarrica', `${SITE}/pages/sweet-villarrica`, 'pastelería'],
];

const DOMAIN_SQL = 'INSERT INTO domain (domain, slug, keywordCount, lastUpdated, added, tags, notification, notification_interval, '
   + 'notification_emails, scrape_strategy, scrape_pagination_limit, scrape_smart_full_fallback, subdomain_matching, ai_settings) '
   + "VALUES (?,?,0,?,?,?,1,?,?,'',0,0,'',?)";
const KEYWORD_SQL = 'INSERT INTO keyword (keyword, device, country, city, domain, lastUpdated, added, position, history, url, tags, '
   + "sticky, updating, target_url, lastUpdateError) VALUES (?,?,?,?,?,?,?,0,?,?,?,0,0,?,'false')";
const EXISTS_SQL = 'SELECT ID FROM keyword WHERE domain = ? AND keyword = ? AND device = ? AND country = ?';

module.exports = {
   up: (queryInterface) => queryInterface.sequelize.transaction(async (t) => {
      const q = (sql, replacements) => queryInterface.sequelize.query(sql, { replacements, transaction: t });
      const now = new Date().toJSON();
      const [dom] = await q('SELECT ID FROM domain WHERE domain = ?', [DOMAIN]);
      if (!dom.length) {
         await q(DOMAIN_SQL, [DOMAIN, 'sweetandgourmet-cl', now, now, '[]', 'daily', '', '{}']);
      }
      let added = 0;
      for (const [keyword, target, tag] of KEYWORDS) {
         // eslint-disable-next-line no-await-in-loop
         const [ex] = await q(EXISTS_SQL, [DOMAIN, keyword, 'desktop', 'CL']);
         if (!ex.length) {
            // eslint-disable-next-line no-await-in-loop
            await q(KEYWORD_SQL, [keyword, 'desktop', 'CL', '', DOMAIN, now, now, '{}', '', JSON.stringify([tag]), target]);
            added += 1;
         }
      }
      console.log(`[MIGRACIÓN] sweetandgourmet.cl: ${added} palabras clave nuevas (Chile, escritorio)`);
   }),
   down: async () => { console.log('[MIGRACIÓN] La reversa no borra sweetandgourmet.cl: se elimina desde el panel.'); },
};
