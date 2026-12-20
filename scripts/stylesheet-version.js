const { createHash } = require('node:crypto');
const { buffer } = require('node:stream/consumers');

let version;

hexo.extend.filter.register('after_generate', async function () {
    const path = 'css/style.css';
    const css = await buffer(this.route.get(path));
    version = createHash('sha256').update(css).digest('hex').slice(0, 12);

    // Hexo can skip writing style.css when only an imported Sass file changed.
    this.route.set(path, css);
});

hexo.extend.helper.register('stylesheet_version', () => version);
