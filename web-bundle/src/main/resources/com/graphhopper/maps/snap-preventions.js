(function () {
    // Values accepted by SnapPreventionEdgeFilter.
    var TYPES = [
        ["motorway", "Motorway"],
        ["trunk", "Trunk"],
        ["tunnel", "Tunnel"],
        ["bridge", "Bridge"],
        ["ferry", "Ferry"],
        ["ford", "Ford"],
        ["roundabout", "Roundabout"]
    ];

    // config.js declares `const config`. That binding is visible to classic scripts,
    // but it is not a property of window.
    function appConfig() {
        try {
            return config;
        } catch (e) {
            return null;
        }
    }

    function selectedTypes() {
        var current = (appConfig() && appConfig().request && appConfig().request.snapPreventions) || [];
        var known = {};
        TYPES.forEach(function (entry) { known[entry[0]] = true; });
        return current.filter(function (name) { return known[name]; });
    }

    function applySelection(selected) {
        var settings = appConfig();
        if (!settings) return;
        if (!settings.request) settings.request = {};
        // The maps bundle reads this array when it builds each /route request.
        settings.request.snapPreventions = selected.slice();
    }

    function reroute() {
        // The maps app reloads the current points from the URL on popstate.
        window.dispatchEvent(new PopStateEvent("popstate"));
    }

    function mount() {
        if (!appConfig() || document.getElementById("snap-preventions")) return;

        var initial = selectedTypes();
        applySelection(initial);
        var selected = {};
        initial.forEach(function (name) { selected[name] = true; });

        var style = document.createElement("style");
        style.textContent = [
            "#snap-preventions{position:absolute;z-index:20;right:12px;bottom:28px;",
            "background:#fff;border:1px solid #d0d4dc;border-radius:8px;",
            "box-shadow:0 1px 4px rgba(0,0,0,.15);padding:8px 10px 6px;",
            "font:13px/1.3 'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;color:#222;max-width:220px}",
            "#snap-preventions h2{margin:0 0 6px;font-size:13px;font-weight:600}",
            "#snap-preventions label{display:flex;align-items:center;gap:6px;margin:2px 0;cursor:pointer}",
            "#snap-preventions p{margin:6px 0 0;color:#666;font-size:11px}"
        ].join("");
        document.head.appendChild(style);

        var panel = document.createElement("aside");
        panel.id = "snap-preventions";
        var title = document.createElement("h2");
        title.textContent = "Avoid snapping onto";
        panel.appendChild(title);

        TYPES.forEach(function (entry) {
            var id = "snap-prevention-" + entry[0];
            var label = document.createElement("label");
            label.htmlFor = id;
            var input = document.createElement("input");
            input.type = "checkbox";
            input.id = id;
            input.value = entry[0];
            input.checked = !!selected[entry[0]];
            input.addEventListener("change", function () {
                var next = Array.prototype.map.call(
                    panel.querySelectorAll("input:checked"),
                    function (box) { return box.value; }
                );
                applySelection(next);
                reroute();
            });
            label.appendChild(input);
            label.appendChild(document.createTextNode(entry[1]));
            panel.appendChild(label);
        });

        var note = document.createElement("p");
        note.textContent = "The route may still travel over these roads.";
        panel.appendChild(note);
        document.body.appendChild(panel);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mount);
    } else {
        mount();
    }
})();
