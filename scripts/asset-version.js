const { createHash } = require('node:crypto');
const { buffer } = require('node:stream/consumers');

const versions = new Map();

hexo.extend.filter.register('after_generate', async function () {
    for (const path of ['css/style.css', 'js/main.js']) {
        const content = await buffer(this.route.get(path));
        versions.set(path, createHash('sha256').update(content).digest('hex').slice(0, 12));

        // Serve the hashed content even when only an imported Sass file changed.
        this.route.set(path, content);
    }
});

hexo.extend.helper.register('versioned_asset', path => {
    if (!versions.has(path)) throw new Error(`Missing asset version for ${path}`);
    return `/${path}?v=${versions.get(path)}`;
});
