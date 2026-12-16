// Checks for the URLs that the admin REST helper sends with the user's nonce.
// See Rest.js. Keep this file free of browser globals so it can be tested in node.

const OVERRIDE_PARAMS = ['_method', '_jsonp', '_envelope'];

// A route is a plain path below the plugin REST base: "feeds", "feeds/12",
// "integrations/providers/thrivecart". No query, fragment, dot, "%" or "\".
const SAFE_ROUTE = /^[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/;

export function isSafeRoute(route) {
    return typeof route === 'string' && SAFE_ROUTE.test(route);
}

// A positive integer id as a string, or '' when the value is anything else.
// Use it on route params before they go into a REST path.
export function toId(value) {
    const id = String(value === undefined || value === null ? '' : value);
    return /^[1-9][0-9]*$/.test(id) ? id : '';
}

// How PHP names a query key: stop at NUL, drop leading spaces. A "[" with a
// matching "]" starts an array (the name is what comes before it). Otherwise
// every " ", "." and "[" becomes "_", so "rest[route" is read as "rest_route".
export function phpParamName(key) {
    const name = key.split('\0')[0].replace(/^ +/, '');
    const open = name.indexOf('[');
    if (open !== -1 && name.indexOf(']', open) !== -1) {
        return name.slice(0, open).replace(/[ .]/g, '_');
    }
    return name.replace(/[ .[]/g, '_');
}

// fullUrl: the exact URL that will be sent, GET data included.
// baseUrl: the plugin REST base, rest_url('fluent_connector/v2').
// separators: PHP's arg_separator.input, sent by the server.
// locationHref: the page URL, used to resolve relative URLs.
export function isSafeRestUrl(fullUrl, baseUrl, separators = '', locationHref = undefined) {
    // "#" cuts the URL, servers read "\" differently, the URL parser strips tabs
    // and newlines (".\t." becomes ".."), and PHP may split the query on ";".
    if (typeof fullUrl !== 'string' || !baseUrl
        || /[#\\;\u0000-\u001F\u007F]/.test(fullUrl)) {
        return false;
    }

    let base, url;
    try {
        base = new URL(baseUrl, locationHref);
        url = new URL(fullUrl, locationHref);
    } catch (e) {
        return false;
    }

    const baseRoute = base.searchParams.get('rest_route'); // plain permalinks
    const plain = baseRoute !== null;
    const prefix = (plain ? baseRoute : base.pathname).replace(/\/$/, '') + '/';

    // PHP splits the query on every separator character; URLSearchParams only on "&".
    const query = fullUrl.split('?').slice(1).join('?');
    for (const separator of String(separators || '')) {
        if (separator !== '&' && query.includes(separator)) {
            return false;
        }
    }

    // The route as written, before new URL() resolves "." and "..": the path on
    // pretty permalinks, the raw first rest_route value on plain ones.
    let written = fullUrl.split('?')[0];
    if (plain) {
        const pair = query.split('&').find(part => part.startsWith('rest_route='));
        written = pair ? pair.slice('rest_route='.length) : '';
    }

    let decoded;
    try {
        decoded = decodeURIComponent(written);
    } catch (e) {
        return false;
    }

    if (/%2f|%5c/i.test(written)
        || decoded.split('/').some(part => part === '.' || part === '..')) {
        return false;
    }

    let routeParams = 0;
    for (const key of url.searchParams.keys()) {
        const name = phpParamName(key);
        if (OVERRIDE_PARAMS.includes(name)) {
            return false;
        }
        if (name === 'rest_route') {
            routeParams++;
        }
    }

    const route = (plain ? url.searchParams.get('rest_route') : url.pathname) || '';

    return url.origin === base.origin
        && routeParams === (plain ? 1 : 0)
        && (!plain || url.pathname === base.pathname)
        && route.startsWith(prefix)
        && !route.split('/').some(part => part === '.' || part === '..');
}
