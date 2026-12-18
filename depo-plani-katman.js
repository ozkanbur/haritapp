/* =========================================================
   Depo planı katmanı (vektör)
   harita.jpg yerine depoyu gerçek koordinatlarla çizer.
   Veri: window.DEPO_PLANI_VERI (depo-plani-veri.js)
   Kullanım: depoPlaniCiz(map) -> true / false
========================================================= */
(function () {
    "use strict";

    var RENK = {
        zemin: "#e7e3da", zeminCizgi: "#cfc8b9",
        alan: "#dcd7cc", alanCizgi: "#c6bfb0",
        parsel: "#ddd8cd", parselCizgi: "#968e7f",
        yol: "#b98a2c", cit: "#7b8494",
        sektor: { A: "#7fcfbf", B: "#f2c98a", C: "#bfb5f5", D: "#f4aaa4" },
        sinir: "rgba(20,30,45,.30)", eksen: "rgba(20,30,45,.35)",
        yesil: "#8cc9aa", yesilCizgi: "#2f7d5b", pbina: "#3a86b8", giris: "#b7791f"
    };

    var CSS = "" +
        ".dp-t{pointer-events:none;white-space:nowrap;font-weight:700;letter-spacing:.4px;" +
        "font-size:var(--dp-fs,12px);color:#2b3442;text-shadow:0 0 3px #fff,0 0 2px #fff;line-height:1}" +
        ".dp-t.dp-buyuk{font-size:calc(var(--dp-fs,12px)*2.2);font-weight:800;color:#8a8270;text-shadow:none;letter-spacing:2px}" +
        ".dp-t.dp-yapi{font-size:calc(var(--dp-fs,12px)*.72);font-weight:600;letter-spacing:.6px}" +
        ".dp-t.dp-giris{font-size:calc(var(--dp-fs,12px)*.74);color:#b7791f;text-shadow:0 0 3px #fff}" +
        ".dp-uzak .dp-t{display:none}" +
        ".dp-orta .dp-t.dp-yapi,.dp-orta .dp-t.dp-giris{display:none}" +
        ".leaflet-depoEtiket-pane{pointer-events:none}";

    function ll(c) { return c.map(function (p) { return [p[1], p[0]]; }); }

    function merkez(r) {
        var x = 0, y = 0, a = 0;
        for (var i = 0; i < r.length - 1; i++) {
            var f = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
            a += f; x += (r[i][0] + r[i + 1][0]) * f; y += (r[i][1] + r[i + 1][1]) * f;
        }
        a *= 3;
        return a ? L.latLng(y / a, x / a) : L.latLng(r[0][1], r[0][0]);
    }

    window.depoPlaniCiz = function (map) {
        var veri = window.DEPO_PLANI_VERI;
        if (!veri || !veri.features || !window.L) {
            return false;
        }

        var stil = document.createElement("style");
        stil.textContent = CSS;
        document.head.appendChild(stil);

        map.createPane("depoPlani").style.zIndex = 250;
        map.createPane("depoEtiket").style.zIndex = 450;
        var cizici = L.canvas({ pane: "depoPlani", padding: 0.3 });
        var ortak = { pane: "depoPlani", renderer: cizici, interactive: false };
        function o(s) { for (var k in ortak) { s[k] = ortak[k]; } return s; }

        var plan = L.layerGroup();
        var etiket = L.layerGroup();

        function aci(a, b) {
            var p = map.project([a[1], a[0]], 18), q = map.project([b[1], b[0]], 18);
            var d = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
            if (d > 90) { d -= 180; }
            if (d < -90) { d += 180; }
            return d;
        }

        function yazi(konum, metin, sinif, donus) {
            etiket.addLayer(L.marker(konum, {
                pane: "depoEtiket", interactive: false, keyboard: false,
                icon: L.divIcon({
                    className: "", iconSize: [0, 0],
                    html: '<div class="dp-t ' + (sinif || "") + '" style="transform:translate(-50%,-50%) rotate(' +
                        (donus || 0).toFixed(1) + 'deg)">' + metin + "</div>"
                })
            }));
        }

        var sira = { zemin: 0, alan: 1, parsel: 2, yol: 3, istif: 4, parselbina: 5, bina: 6, yapi: 6, cit: 7, giris: 8 };
        var ozellikler = veri.features.slice().sort(function (a, b) {
            return (sira[a.properties.layer] || 0) - (sira[b.properties.layer] || 0);
        });

        ozellikler.forEach(function (f) {
            var P = f.properties, g = f.geometry;
            if (g.type === "Polygon") {
                var r = g.coordinates[0];
                switch (P.layer) {
                    case "zemin":
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.zeminCizgi, weight: 1.5, fillColor: RENK.zemin, fillOpacity: 1 })));
                        break;
                    case "alan":
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.alanCizgi, weight: 1, fillColor: RENK.alan, fillOpacity: 1 })));
                        break;
                    case "parsel":
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.parselCizgi, weight: 1.3, dashArray: "8 6", fillColor: RENK.parsel, fillOpacity: 1 })));
                        yazi(merkez(r), P.name, "dp-buyuk", 0);
                        break;
                    case "istif":
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.sinir, weight: 1, fillColor: RENK.sektor[P.name[0]] || "#ccc", fillOpacity: 0.85 })));
                        if (P.axis) {
                            plan.addLayer(L.polyline(ll(P.axis), o({ color: RENK.eksen, weight: 1, dashArray: "5 6" })));
                        }
                        yazi(merkez(r), P.name, "", P.axis ? aci(P.axis[0], P.axis[1]) : 0);
                        break;
                    case "parselbina":
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.pbina, weight: 1.3, dashArray: "6 5", fill: false })));
                        break;
                    default:
                        plan.addLayer(L.polygon(ll(r), o({ color: RENK.yesilCizgi, weight: 1.1, fillColor: RENK.yesil, fillOpacity: 1 })));
                        if (P.name) { yazi(merkez(r), P.name, "dp-yapi", 0); }
                }
            } else if (g.type === "LineString") {
                var c = g.coordinates;
                if (P.layer === "cit") {
                    plan.addLayer(L.polyline(ll(c), o({ color: RENK.cit, weight: 1.3, opacity: 0.95 })));
                    plan.addLayer(L.polyline(ll(c), o({ color: RENK.cit, weight: 6, opacity: 0.75, dashArray: "1.3 15", lineCap: "butt" })));
                } else if (P.layer === "yol") {
                    plan.addLayer(L.polyline(ll(c), o({ color: RENK.yol, weight: 1.3, opacity: 0.6, dashArray: "7 9" })));
                } else if (P.layer === "giris") {
                    var a = aci(c[0], c[1]);
                    plan.addLayer(L.polyline(ll(c), o({ color: RENK.giris, weight: 2, opacity: 0.9 })));
                    etiket.addLayer(L.marker([c[1][1], c[1][0]], {
                        pane: "depoEtiket", interactive: false, keyboard: false,
                        icon: L.divIcon({
                            className: "", iconSize: [0, 0],
                            html: '<svg width="16" height="16" viewBox="0 0 18 18" style="transform:translate(-8px,-8px) rotate(' +
                                a.toFixed(1) + 'deg);overflow:visible"><path d="M18 9 L3 2 L6 9 L3 16 Z" fill="' + RENK.giris + '"/></svg>'
                        })
                    }));
                    var m = L.latLng((c[0][1] + c[1][1]) / 2, (c[0][0] + c[1][0]) / 2);
                    etiket.addLayer(L.marker(m, {
                        pane: "depoEtiket", interactive: false, keyboard: false,
                        icon: L.divIcon({
                            className: "", iconSize: [0, 0],
                            html: '<div class="dp-t dp-giris" style="transform:translate(-50%,-50%) rotate(' + a.toFixed(1) +
                                'deg) translateY(-10px)">' + String(P.name).replace("PARSEL", "Parsel") + " girişi</div>"
                        })
                    }));
                }
            }
        });

        plan.addTo(map);
        etiket.addTo(map);

        var kap = map.getContainer();
        kap.style.background = "#f1f2ef";
        function yakinlik() {
            var z = map.getZoom();
            kap.style.setProperty("--dp-fs", Math.max(8, Math.min(26, 12 * Math.pow(2, z - 17.6))).toFixed(1) + "px");
            kap.classList.toggle("dp-uzak", z < 16.4);
            kap.classList.toggle("dp-orta", z >= 16.4 && z < 17.4);
        }
        map.on("zoomend", yakinlik);
        yakinlik();
        return true;
    };
})();
