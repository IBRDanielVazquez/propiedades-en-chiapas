import fs from 'fs';
import path from 'path';

// 1. Cargar el index.html original del build
const indexPath = path.resolve('dist/index.html');
let content = fs.readFileSync(indexPath, 'utf-8');

// Inyectar Cache Buster en comentario HTML (preservando integridad de ES modules)
if (!content.includes('<!-- v3.')) {
    content = content.replace('</body>', `<!-- v3.9.5-CACHEBUSTED --></body>`);
} else {
    content = content.replace(/<!-- v3\.[0-9\.\-A-Z]+ -->/g, `<!-- v3.9.5-CACHEBUSTED -->`);
}

// Guardar el dist/index.html principal optimizado
fs.writeFileSync(indexPath, content);
console.log('Cache buster injected into dist/index.html');

// ==========================================================================
// 2. PRERENDER MULTI-LANDING: Generar index.html específicos para RIOJA
// ==========================================================================

const buildRiojaLandingHTML = () => {
    let riojaContent = content;
    
    // Reemplazar Título
    riojaContent = riojaContent.replace(
        /<title>[^<]+<\/title>/,
        '<title>RIOJA | Terrenos en Berriozábal con Escritura Pública</title>'
    );
    
    // Reemplazar OG Title
    riojaContent = riojaContent.replace(
        /<meta property="og:title" content="[^"]+" \/>/,
        '<meta property="og:title" content="RIOJA | Terrenos en Berriozábal con Escritura Pública" />'
    );
    
    // Reemplazar OG Description
    riojaContent = riojaContent.replace(
        /<meta property="og:description" content="[^"]+" \/>/,
        '<meta property="og:description" content="Conoce RIOJA, un desarrollo ubicado en Berriozábal con terrenos de 200 m², escritura pública, financiamiento accesible y recorrido virtual 360°." />'
    );
    
    // Reemplazar OG Image
    riojaContent = riojaContent.replace(
        /<meta property="og:image" content="[^"]+" \/>/,
        '<meta property="og:image" content="https://www.propiedadesenchiapas.com/rioja/og-image-1200x630.jpg" />'
    );
    
    // Reemplazar OG URL
    riojaContent = riojaContent.replace(
        /<meta property="og:url" content="[^"]+" \/>/,
        '<meta property="og:url" content="https://www.propiedadesenchiapas.com/rioja/" />'
    );

    const destDir = path.resolve('dist/rioja');
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }
    
    fs.writeFileSync(path.join(destDir, 'index.html'), riojaContent);
    console.log('Successfully generated dist/rioja/index.html with specific Open Graph metadata.');
};

const buildRioja360HTML = () => {
    let rioja360Content = content;
    
    // Reemplazar Título
    rioja360Content = rioja360Content.replace(
        /<title>[^<]+<\/title>/,
        '<title>RIOJA 360° | Recorre el desarrollo como si estuvieras ahí</title>'
    );
    
    // Reemplazar OG Title
    rioja360Content = rioja360Content.replace(
        /<meta property="og:title" content="[^"]+" \/>/,
        '<meta property="og:title" content="RIOJA 360° | Recorre el desarrollo como si estuvieras ahí" />'
    );
    
    // Reemplazar OG Description
    rioja360Content = rioja360Content.replace(
        /<meta property="og:description" content="[^"]+" \/>/,
        '<meta property="og:description" content="Explora RIOJA en un recorrido virtual 360° y conoce su ubicación, accesos y entorno desde cualquier lugar." />'
    );
    
    // Reemplazar OG Image
    rioja360Content = rioja360Content.replace(
        /<meta property="og:image" content="[^"]+" \/>/,
        '<meta property="og:image" content="https://www.propiedadesenchiapas.com/rioja/og-image-360-1200x630.jpg" />'
    );
    
    // Reemplazar OG URL
    rioja360Content = rioja360Content.replace(
        /<meta property="og:url" content="[^"]+" \/>/,
        '<meta property="og:url" content="https://www.propiedadesenchiapas.com/rioja/360/" />'
    );

    const destDir = path.resolve('dist/rioja/360');
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }
    
    fs.writeFileSync(path.join(destDir, 'index.html'), rioja360Content);
    console.log('Successfully generated dist/rioja/360/index.html with specific 360 Open Graph metadata.');
};

// Ejecutar generadores
buildRiojaLandingHTML();
buildRioja360HTML();

// Metadata específica para la landing de Cascadas del Sur, servida por Vercel.
const cascadasContent = content
    .replace('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />', '<link rel="icon" type="image/png" href="/cascadas/favicon.png" /><link rel="apple-touch-icon" href="/cascadas/apple-touch-icon.png" />')
    .replace(/<title>[^<]+<\/title>/, '<title>Terrenos de 200 m² en Berriozábal | Cascadas del Sur</title>')
    .replace(/<meta property="og:title" content="[^"]+" \/>/, '<meta property="og:title" content="Terrenos de 200 m² en Berriozábal | Cascadas del Sur" />')
    .replace(/<meta property="og:description" content="[^"]+" \/>/, '<meta property="og:description" content="Escritura pública, financiamiento y recorrido 360°. Conoce el desarrollo y consulta las condiciones vigentes." />')
    .replace(/<meta property="og:image" content="[^"]+" \/>/, '<meta property="og:image" content="https://www.propiedadesenchiapas.com/cascadas/og-cascadas.jpg" /><meta property="og:image:secure_url" content="https://www.propiedadesenchiapas.com/cascadas/og-cascadas.jpg" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta property="og:image:alt" content="Terrenos en Cascadas del Sur Residencial, Berriozábal, Chiapas" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://www.propiedadesenchiapas.com/cascadas/og-cascadas.jpg" /><meta name="twitter:title" content="Terrenos de 200 m² en Berriozábal | Cascadas del Sur" /><meta name="twitter:description" content="Escritura pública, financiamiento y recorrido 360°. Conoce el desarrollo y consulta las condiciones vigentes." />')
    .replace(/<meta property="og:url" content="[^"]+" \/>/, '<meta property="og:url" content="https://www.propiedadesenchiapas.com/cascadas-del-sur/" />')
    .replace('</head>', '<meta name="description" content="Terrenos residenciales desde 200 m² en Berriozábal, Chiapas, con escritura pública y financiamiento. Explora fotos, recorrido 360° y agenda una visita." /><link rel="canonical" href="https://www.propiedadesenchiapas.com/cascadas-del-sur/" /><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","name":"Cascadas del Sur Residencial","description":"Terrenos residenciales desde 200 m² con escritura pública y opciones de financiamiento en Berriozábal, Chiapas.","url":"https://www.propiedadesenchiapas.com/cascadas-del-sur/","inLanguage":"es-MX"}</script></head>')
    .replace('<div id="root"></div>', '<div id="root"><main style="max-width:760px;margin:64px auto;padding:24px;font-family:system-ui;color:#18333a"><p>Berriozábal, Chiapas</p><h1>Terrenos de 200 m² en Cascadas del Sur</h1><p>Terrenos residenciales con escritura pública y opciones de financiamiento en el corredor Tuxtla–Berriozábal. Explora fotografías, recorrido 360°, master plan y ubicación, o agenda una visita.</p><h2>Información del desarrollo</h2><p>La superficie estándar comunicada es de 200 m², equivalente a 10 × 20 m. La disponibilidad, precio y condiciones vigentes se confirman con un asesor.</p></main></div>');
const cascadasDir = path.resolve('dist/cascadas-del-sur');
fs.mkdirSync(cascadasDir, { recursive: true });
fs.writeFileSync(path.join(cascadasDir, 'index.html'), cascadasContent);
console.log('Successfully generated dist/cascadas-del-sur/index.html with specific metadata.');

// 404 real: Vercel sirve dist/404.html con estatus 404 para rutas inexistentes;
// React monta y muestra el componente NotFound.
fs.writeFileSync(path.resolve('dist/404.html'), content.replace('</head>', '<meta name="robots" content="noindex" /></head>'));
console.log('Generated dist/404.html');

// ==========================================================================
// HOME LEGIBLE PARA BUSCADORES E IA: metadatos, JSON-LD y contenido en el HTML crudo
// (createRoot reemplaza este contenido al montar React; no cambia la UI).
// ==========================================================================
const SITE = 'https://propiedadesenchiapas.com';
const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
        {
            '@type': 'RealEstateAgent',
            '@id': `${SITE}/#org`,
            name: 'Propiedades en Chiapas',
            url: `${SITE}/`,
            logo: `${SITE}/og-portal.jpg`,
            image: `${SITE}/og-portal.jpg`,
            description: 'Portal inmobiliario de Chiapas: casas, terrenos, desarrollos y locales comerciales en Tuxtla Gutiérrez, Berriozábal, Ocozocoautla y alrededores.',
            telephone: '+52 961 246 6204',
            email: 'contacto@propiedadesenchiapas.com',
            areaServed: { '@type': 'State', name: 'Chiapas' },
            address: { '@type': 'PostalAddress', addressRegion: 'Chiapas', addressCountry: 'MX' },
            contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: '+52 961 246 6204', email: 'contacto@propiedadesenchiapas.com', availableLanguage: 'es' }]
        },
        {
            '@type': 'WebSite',
            '@id': `${SITE}/#website`,
            url: `${SITE}/`,
            name: 'Propiedades en Chiapas',
            inLanguage: 'es-MX',
            publisher: { '@id': `${SITE}/#org` }
        }
    ]
};
const homeDescription = 'Casas, terrenos, desarrollos y locales comerciales en Chiapas. Terrenos con escritura pública y financiamiento en Tuxtla Gutiérrez, Berriozábal y Ocozocoautla.';
const homeHead = `<meta name="description" content="${homeDescription}" /><link rel="canonical" href="${SITE}/" /><link rel="alternate" type="text/plain" href="${SITE}/llms.txt" title="llms.txt" /><script type="application/ld+json">${JSON.stringify(homeJsonLd)}</script></head>`;
const homeBody = `<div id="root"><main style="max-width:760px;margin:48px auto;padding:24px;font-family:system-ui,sans-serif;color:#0A0838">`
    + `<h1>Propiedades en Chiapas: casas, terrenos y desarrollos</h1>`
    + `<p>${homeDescription}</p>`
    + `<h2>Desarrollos</h2><ul>`
    + `<li><a href="/rioja/">RIOJA — terrenos en Berriozábal</a></li>`
    + `<li><a href="/cascadas-del-sur/">Cascadas del Sur — terrenos de 200 m² en Berriozábal</a></li>`
    + `<li><a href="/bella-vista-terrenos-en-ocozocoautla-en-pagos/">Bella Vista — terrenos en Ocozocoautla</a></li>`
    + `<li><a href="/la-canada-desarrollo-eco-campestre/">La Cañada — desarrollo eco-campestre</a></li>`
    + `<li><a href="/monte-de-los-olivos/">Monte de los Olivos — Berriozábal</a></li>`
    + `<li><a href="/colinas-del-campestre/">Colinas del Campestre — Tuxtla Gutiérrez</a></li>`
    + `<li><a href="/el-higo-copoya-terrenos-10x20-en-copoya/">El Higo — terrenos 10×20 en Copoya</a></li>`
    + `<li><a href="/fraccionamiento-montecristo/">Fraccionamiento Montecristo</a></li>`
    + `<li><a href="/la-sima-park-terrenos-en-ocozocoautla/">La Sima Park — Ocozocoautla</a></li>`
    + `<li><a href="/cuauhtli-terrenos-en-venta-en-el-jobo/">Cuauhtli — terrenos en El Jobo</a></li>`
    + `<li><a href="/quinta-en-berriozabal/">Quinta en Berriozábal</a></li>`
    + `</ul>`
    + `<h2>Contacto</h2><p>Teléfono y WhatsApp: <a href="tel:+529612466204">961 246 6204</a> · Correo: <a href="mailto:contacto@propiedadesenchiapas.com">contacto@propiedadesenchiapas.com</a></p>`
    + `<p><a href="/asesores">¿Eres asesor inmobiliario? Publica tus propiedades</a> · <a href="/privacidad">Aviso de privacidad</a></p>`
    + `</main></div>`;
let homeHtml = fs.readFileSync(indexPath, 'utf-8');
if (!homeHtml.includes('rel="canonical"')) {
    homeHtml = homeHtml.replace('</head>', homeHead).replace('<div id="root"></div>', homeBody);
    fs.writeFileSync(indexPath, homeHtml);
    console.log('Home: metadatos, JSON-LD y contenido estático inyectados en dist/index.html');
}

// Todas las landings registran aperturas de WhatsApp mediante un único punto.
const injectWhatsappCapture = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, entry.name);
        if (entry.isDirectory()) injectWhatsappCapture(fullPath);
        if (entry.isFile() && entry.name === 'index.html') {
            let html = fs.readFileSync(fullPath, 'utf-8');
            if (!html.includes('/whatsapp-capture.js')) {
                html = html.replace('</body>', '<script src="/whatsapp-capture.js" defer></script></body>');
                fs.writeFileSync(fullPath, html);
            }
        }
    }
};
injectWhatsappCapture(path.resolve('dist'));
console.log('WhatsApp capture enabled for every generated landing.');
