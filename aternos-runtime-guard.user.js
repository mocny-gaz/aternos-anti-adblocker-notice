// ==UserScript==
// @name         Aternos Debloat: Runtime Guard
// @namespace    https://github.com/mocny-gaz/aternos-debloat
// @version      1.0.0
// @description  Prevents two identified Aternos runtime compatibility issues.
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

    const PREFIX = '[Aternos Runtime Guard]';
    const SCRIPTLET_GUARD_MARKER = Symbol.for(
        'mocny-gaz.aternos-debloat.scriptlet-guard'
    );
    const LOOP_GUARD_MARKER = Symbol.for(
        'mocny-gaz.aternos-debloat.loop-guard'
    );

    function installScriptletGuardCompatibility() {
        const descriptor = Object.getOwnPropertyDescriptor(
            RegExp.prototype,
            'test'
        );

        if (!descriptor || typeof descriptor.value !== 'function') {
            console.warn(PREFIX, 'RegExp.prototype.test is unavailable.');
            return false;
        }

        if (descriptor.get?.[SCRIPTLET_GUARD_MARKER]) {
            return true;
        }

        if (descriptor.configurable !== true) {
            console.warn(PREFIX, 'RegExp.prototype.test cannot be safely intercepted.');
            return false;
        }

        const nativeTest = descriptor.value;

        function getNativeTest() {
            return nativeTest;
        }

        Object.defineProperty(getNativeTest, SCRIPTLET_GUARD_MARKER, {
            value: true
        });

        Object.defineProperty(RegExp.prototype, 'test', {
            configurable: true,
            enumerable: descriptor.enumerable,
            get: getNativeTest,
            set(candidate) {
                let source = '';

                if (typeof candidate === 'function') {
                    try {
                        source = Function.prototype.toString.call(candidate);
                    } catch {
                        // Treat an unreadable function as an unrelated assignment.
                    }
                }

                const isAternosScriptletGuard =
                    typeof candidate === 'function' &&
                    source.includes('document.currentScript') &&
                    source.includes('nextElementSibling') &&
                    source.includes('textContent');

                Object.defineProperty(
                    RegExp.prototype,
                    'test',
                    descriptor
                );

                if (isAternosScriptletGuard) {
                    console.info(PREFIX, 'Skipped the identified Aternos ScriptletGuard override.');
                    return;
                }

                Object.defineProperty(RegExp.prototype, 'test', {
                    ...descriptor,
                    value: candidate
                });
            }
        });

        return true;
    }

    function installPathnameLoopGuard() {
        const descriptor = Object.getOwnPropertyDescriptor(
            String.prototype,
            'startsWith'
        );

        if (!descriptor || typeof descriptor.value !== 'function') {
            console.warn(PREFIX, 'String.prototype.startsWith is unavailable.');
            return false;
        }

        if (descriptor.value[LOOP_GUARD_MARKER]) {
            return true;
        }

        const nativeStartsWith = descriptor.value;
        let preventedCount = 0;
        let warningShown = false;

        const guardedStartsWith = new Proxy(nativeStartsWith, {
            apply(target, thisArg, args) {
                if (
                    args.length === 1 &&
                    args[0] === '/files' &&
                    thisArg === location.pathname
                ) {
                    const nativeResult = Reflect.apply(target, thisArg, args);

                    if (nativeResult) {
                        return nativeResult;
                    }

                    const stack = new Error().stack || '';
                    if (stack.includes('WYlfoU')) {
                        preventedCount++;

                        if (!warningShown) {
                            warningShown = true;
                            console.warn(PREFIX, 'Prevented the identified Aternos pathname loop.');
                        }

                        return true;
                    }

                    return nativeResult;
                }

                return Reflect.apply(target, thisArg, args);
            }
        });

        Object.defineProperty(guardedStartsWith, LOOP_GUARD_MARKER, {
            value: true
        });

        Object.defineProperty(String.prototype, 'startsWith', {
            ...descriptor,
            value: guardedStartsWith
        });

        Object.defineProperty(window, '__ATERNOS_RUNTIME_GUARD_STATUS__', {
            configurable: true,
            value: () => ({
                installed: String.prototype.startsWith === guardedStartsWith,
                preventedCount
            })
        });

        return true;
    }

    const scriptletGuardInstalled = installScriptletGuardCompatibility();
    const loopGuardInstalled = installPathnameLoopGuard();

    console.info(PREFIX, 'Ready.', {
        scriptletGuardInstalled,
        loopGuardInstalled
    });
})();
