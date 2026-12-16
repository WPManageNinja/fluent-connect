import {isSafeRestUrl, isSafeRoute} from './RestUrlGuard';

// Every request carries the user's REST nonce, so this helper must only send
// requests to the plugin's own routes, with the method and data the code chose.
// A route param or page-URL value must never be able to pick the route, the
// method (_method), or the response format (_jsonp). See RestUrlGuard.js.
const request = function(method, route, data = {}) {
    const rest = window.fluentFrameworkAdmin.rest;

    const reject = () => window.jQuery.Deferred().reject({
        message: 'Invalid REST route.'
    }).promise();

    if (!isSafeRoute(route)) {
        return reject();
    }

    let url = `${rest.url}/${route}`;

    // GET data goes into the URL. Build it here so the check sees the exact URL.
    if (method.toUpperCase() === 'GET') {
        const query = window.jQuery.param(data || {});
        if (query) {
            url += (url.indexOf('?') === -1 ? '?' : '&') + query;
        }
        data = undefined;
    }

    if (!isSafeRestUrl(url, rest.url, rest.query_separators, window.location.href)) {
        return reject();
    }

    const headers = {'X-WP-Nonce': rest.nonce};

    if (['PUT', 'PATCH', 'DELETE'].indexOf(method.toUpperCase()) !== -1) {
        headers['X-HTTP-Method-Override'] = method;
        method = 'POST';
    }

    return window.jQuery.ajax({
        url: url,
        type: method,
        data: data,
        dataType: 'json',
        jsonp: false,
        headers: headers
    });
}

export default {
    get(route, data = {}) {
        return request('GET', route, data);
    },
    post(route, data = {}) {
        return request('POST', route, data);
    },
    delete(route, data = {}) {
        return request('DELETE', route, data);
    },
    put(route, data = {}) {
        return request('PUT', route, data);
    },
    patch(route, data = {}) {
        return request('PATCH', route, data);
    }
};

jQuery(document).ajaxSuccess((event, xhr, settings) => {
    const nonce = xhr.getResponseHeader('X-WP-Nonce');
    if (nonce) {
        window.fluentFrameworkAdmin.rest.nonce = nonce;
    }
});
