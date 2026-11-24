// PoloRank migration POLO-2026-11-24-01: palabras clave de lagos-henriquez.cl (Constructora Lagos Henríquez, Chile),
// pedidas por Fabián el 2026-11-24 ("las 10 principales… solo desktop"). El dominio ya lo creó Fabián desde el panel;
// si no existiera (base nueva), se crea sin Visibilidad IA. 10 palabras clave en Chile, escritorio, con URL objetivo
// (lista en Empresas/EMIGNIA/Clientes/LagosHenriquez/investigacion/MONITOREO-POSICIONES.md). Idempotente: no duplica.
const DOMAIN = 'lagos-henriquez.cl';
const SITE = 'https://lagos-henriquez.cl';
const KEYWORDS = [
   ['casas modernas', `${SITE}/proyectos/`, 'proyectos'],
   ['construcción de casas', `${SITE}/`, 'inicio'],
   ['casas de campo modernas', `${SITE}/proyectos/`, 'proyectos'],
   ['casas llave en mano', `${SITE}/casas-llave-en-mano/`, 'llave en mano'],
   ['construye tu casa', `${SITE}/casas-llave-en-mano/`, 'llave en mano'],
   ['constructora temuco', `${SITE}/donde-construimos/`, 'zonas'],
   ['constructora villarrica', `${SITE}/donde-construimos/`, 'zonas'],
   ['constructora pucón', `${SITE}/donde-construimos/`, 'zonas'],
   ['constructora sur de chile', `${SITE}/`, 'inicio'],
   ['construcción de casas en el sur de chile', `${SITE}/`, 'inicio'],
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
         await q(DOMAIN_SQL, [DOMAIN, 'lagos-henriquez-cl', now, now, '[]', 'daily', '', '{}']);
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
      console.log(`[MIGRACIÓN] lagos-henriquez.cl: ${added} palabras clave nuevas (Chile, escritorio)`);
   }),
   down: async () => { console.log('[MIGRACIÓN] La reversa no borra lagos-henriquez.cl: se elimina desde el panel.'); },
};
