const aria2Bridge = (function() {
    let pending = new Map();
    let count = 0;

    function broadcast(aria2c, params) {
        let id = count++;

        return new Promise(function(resolve, reject) {
            let timer = setTimeout(function() {
                pending.delete(id);
                reject( new Error('"Download With Aria2" is either not installed, disabled, or lower than v4.17.0.3548.') );
            }, 3000);

            pending.set(id, function(result) {
                clearTimeout(timer);
                pending.delete(id);
                resolve(result);
            });

            window.postMessage({ aria2c, id, params });
        });
    }

    function listener(event) {
        let message = event.data;

        if (message.aria2c !== 'aria2c_response') {
            return;
        }

        let id = message.id;
        let handler = pending.get(id);

        if (handler !== undefined) {
            handler(message.result);
        }
    }

    if (typeof window.aria2BridgeListener === 'function') {
        window.removeEventListener('message', window.aria2BridgeListener);
    }

    window.addEventListener('message', listener);
    window.aria2BridgeListener = listener;

    return {
        status() {
            return broadcast('aria2c_status');
        },
        download(params) {
            return broadcast('aria2c_download', params);
        }
    };
})();
