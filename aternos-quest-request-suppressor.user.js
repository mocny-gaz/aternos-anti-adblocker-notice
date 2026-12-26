// ==UserScript==
// @name         Aternos Debloat: Quest Request Suppressor
// @namespace    https://github.com/mocny-gaz/aternos-debloat
// @version      1.0.0
// @description  Suppresses the automatic rewarded-ad quest token request.
// @author       mocny-gaz
// @homepageURL  https://github.com/mocny-gaz/aternos-debloat
// @supportURL   https://github.com/mocny-gaz/aternos-debloat/issues
// @match        https://aternos.org/*
// @match        https://*.aternos.org/*
// @run-at       document-start
// @sandbox      raw
// @grant        none
// @noframes
// ==/UserScript==

(() => {
    'use strict';

    const PREFIX = '[Aternos Quest Suppressor]';
    const STATE_KEY = '__ATERNOS_QUEST_REQUEST_SUPPRESSOR__';

    if (window[STATE_KEY]?.installed) {
        return;
    }

    const nativeFetch = window.fetch;
    if (typeof nativeFetch !== 'function') {
        console.warn(PREFIX, 'fetch is unavailable; no changes were made.');
        return;
    }

    const state = {
        installed: false,
        suppressedRequests: 0
    };

    const failureBody = JSON.stringify({
        success: false,
        error: null,
        data: null
    });

    const guardedFetch = new Proxy(nativeFetch, {
        apply(target, thisArg, args) {
            const input = args[0];
            const options = args[1] || {};
            let requestUrl;

            try {
                const rawUrl = typeof input === 'string'
                    ? input
                    : input instanceof URL
                        ? input.href
                        : input?.url;

                if (typeof rawUrl === 'string') {
                    requestUrl = new URL(rawUrl, location.href);
                }
            } catch {
                // Invalid input is passed to the native fetch implementation.
            }

            const requestMethod = String(
                options.method ?? input?.method ?? 'GET'
            ).toUpperCase();

            if (
                requestUrl?.origin === location.origin &&
                requestUrl.pathname === '/ajax/account/quests/ad-token' &&
                requestMethod === 'POST' &&
                typeof options.body === 'string'
            ) {
                let payload;

                try {
                    payload = JSON.parse(options.body);
                } catch {
                    payload = null;
                }

                if (payload?.quest === 'rewarded-ad') {
                    state.suppressedRequests++;

                    return Promise.resolve(new Response(failureBody, {
                        status: 200,
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    }));
                }
            }

            return Reflect.apply(target, thisArg, args);
        }
    });

    try {
        window.fetch = guardedFetch;

        if (window.fetch !== guardedFetch) {
            throw new Error('The fetch wrapper could not be installed.');
        }

        state.installed = true;
        Object.defineProperty(window, STATE_KEY, {
            configurable: true,
            value: state
        });

        console.info(PREFIX, 'Installed.');
    } catch (error) {
        console.error(PREFIX, 'Installation failed.', error);
    }
})();
