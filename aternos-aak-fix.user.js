// ==UserScript==
// @name         Aternos Functionality + Static Favicon Fix
// @namespace    local.aternos.continue-state
// @version      1.1.1
// @description  Enables Aternos server/config controls immediately and keeps its tab icon static.
// @match        https://aternos.org/*
// @match        https://*.aternos.org/*
// @run-at       document-start
// @sandbox      raw
// @grant        none
// @noframes
// ==/UserScript==

(() => {
    'use strict';

    const PREFIX = '[Aternos Continue-State Fix]';
    const MARKER_NAME = 'DnrjQVwSYaeBrNAMzDE';
    const MARKER_VALUE = "CRc|Wr(0T1C|W%7'P";
    const CANVAS_MARKER = Symbol.for('local.aternos.staticFavicon.getContext');

    let markerWrites = 0;
    let lastReason = 'not set';
    let lastError = null;
    let faviconSuppressedCount = 0;

    function setMarker(reason) {
        if (window[MARKER_NAME] === MARKER_VALUE) return true;

        try {
            const descriptor = Object.getOwnPropertyDescriptor(window, MARKER_NAME);

            if (!descriptor || descriptor.configurable) {
                Object.defineProperty(window, MARKER_NAME, {
                    configurable: true,
                    enumerable: true,
                    writable: true,
                    value: MARKER_VALUE
                });
            } else if ('value' in descriptor && descriptor.writable) {
                window[MARKER_NAME] = MARKER_VALUE;
            }

            if (window[MARKER_NAME] !== MARKER_VALUE) {
                throw new Error('The Aternos action marker could not be verified.');
            }

            markerWrites++;
            lastReason = reason;
            lastError = null;
            console.info(PREFIX, 'Aternos action marker is ready.', { reason });
            return true;
        } catch (error) {
            lastError = String(error);
            console.error(PREFIX, 'Could not set the Aternos action marker.', error);
            return false;
        }
    }

    function installStaticFavicon() {
        const prototype = HTMLCanvasElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(prototype, 'getContext');

        if (!descriptor || typeof descriptor.value !== 'function') {
            console.warn(PREFIX, 'Canvas getContext was not available.');
            return false;
        }

        if (descriptor.value[CANVAS_MARKER]) return true;

        const nativeGetContext = descriptor.value;
        const guardedGetContext = new Proxy(nativeGetContext, {
            apply(target, thisArg, args) {
                if (
                    String(args[0] ?? '').toLowerCase() === '2d' &&
                    thisArg instanceof HTMLCanvasElement &&
                    thisArg.width === 64 &&
                    thisArg.height === 64
                ) {
                    const stack = new Error().stack || '';

                    if (/panel-server-[a-f0-9]+\.js/i.test(stack)) {
                        faviconSuppressedCount++;
                        return null;
                    }
                }

                return Reflect.apply(target, thisArg, args);
            }
        });

        Object.defineProperty(guardedGetContext, CANVAS_MARKER, { value: true });
        Object.defineProperty(prototype, 'getContext', {
            ...descriptor,
            value: guardedGetContext
        });

        return true;
    }

    // Set the marker before Aternos loads its application scripts.
    setMarker('document-start');

    // If a later Aternos script changes the marker, restore it during the
    // capture phase, before the clicked control's own handler runs.
    document.addEventListener('click', () => {
        if (window[MARKER_NAME] !== MARKER_VALUE) {
            setMarker('before click handler');
        }
    }, true);

    document.addEventListener('keydown', event => {
        if (
            (event.key === 'Enter' || event.key === ' ') &&
            window[MARKER_NAME] !== MARKER_VALUE
        ) {
            setMarker('before keyboard action');
        }
    }, true);

    const faviconPatchInstalled = installStaticFavicon();

    function gateStatus() {
        const optionsChecks = {
            negativeCheck1:
                window['IJFCXxwRjDkZhmRX'] !==
                'T^yyWeA;L^6[NDI}DQc}Bc}=!:I',
            negativeCheck2:
                window['bqWIUbnVWLfyTcPRvg'] !==
                'eHrS-HO<PcC|6xs8:',
            markerCheck:
                window[MARKER_NAME] === MARKER_VALUE,
            negativeCheck3:
                window['ZzMntuPNuVxaEgYn'] !==
                'u0F;3A5VF1#1C>y=0'
        };

        let startChecks;
        try {
            startChecks = {
                negativeCheck1:
                    atob('dVdFNEZIWk85b3JcbXk4eyZ2PmJFeTsmTigxR3Z0LC8=') !==
                    window.hTqvTtPXKUiOJKvO,
                negativeCheck2:
                    atob('c0U6LlY=') + '%v{9;?TQZ|' +
                    atob('aFl0Tl8=') + atob('NCFx') !==
                    window[atob('UUg=') + atob('d1Y=') + atob('c3g=') + 'FfaGrRLnpTrbSkX'],
                negativeCheck3:
                    window['qOZD' + atob('c0V0Wg==') + 'JQoDtinaPx'] !==
                    atob('a0tZI3t1cEBiZQ=='),
                negativeCheck4:
                    atob('ZVAkc0YzKnIpIWdIOFo=') !==
                    window[atob(atob('WVUxS1NGVnBVMHh4YldGNGNGWllVZz09'))],
                markerCheck:
                    window[MARKER_NAME] === atob('Q1JjfFdyKDBUMUN8VyU3J1A='),
                markerCheck2:
                    window['Dnrj' + atob('UVZ3Uw==') + 'YaeB' +
                        atob('ck5BTQ==') + 'zDE'] ===
                    atob('Q1I=') + atob('Y3w=') + atob('V3I=') +
                        '(0T1C|' + atob('VyU=') + "7'P"
            };
        } catch (error) {
            startChecks = { decodeError: false, error: String(error) };
        }

        return {
            markerSet: window[MARKER_NAME] === MARKER_VALUE,
            optionsAllowed: Object.values(optionsChecks).every(Boolean),
            optionsChecks,
            startAllowed: Object.values(startChecks).every(Boolean),
            startChecks,
            markerWrites,
            lastReason,
            lastError,
            faviconPatchInstalled,
            faviconSuppressedCount
        };
    }

    Object.defineProperty(window, '__ATERNOS_CONTINUE_STATE_FIX__', {
        configurable: true,
        value: gateStatus
    });

    console.info(PREFIX, 'Installed. No DOM-ready timer or prompt scan is used.');
})();