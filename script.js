document.addEventListener("DOMContentLoaded", () => {
    // Datos: única fuente para textos y cuadrículas
    const datos = {
        universidades: { total: 1504, origen: 185, destino: 87 },
        escuelas: { total: 303, origen: 155, destino: 7 },
    };

    document.querySelectorAll("[data-dato]").forEach((el) => {
        const [grupo, campo] = el.dataset.dato.split(".");
        el.textContent = datos[grupo][campo];
    });

    // Cuadrículas de ranking
    const ranking = (id, { total, origen, destino }) => {
        const min = Math.min(origen, destino);
        const max = Math.max(origen, destino);
        const celdas = Array.from({ length: total }, (_, i) => {
            const n = i + 1;
            const clase = n === destino ? "destino" : n === origen ? "origen" : n > min && n < max ? "entre" : "";
            return `<span class="${clase}">${n}</span>`;
        });
        document.getElementById(id).innerHTML = celdas.join("");
    };

    ranking("universidades", datos.universidades);
    ranking("escuelas", datos.escuelas);

    // Infografía Nivel FAU: resaltar la etapa seleccionada
    const etapas = document.querySelectorAll(".infografia .stage");

    const activar = (etapa) => {
        const yaActiva = etapa.classList.contains("active");
        etapas.forEach((e) => {
            e.classList.remove("active");
            e.setAttribute("aria-pressed", "false");
        });
        if (!yaActiva) {
            etapa.classList.add("active");
            etapa.setAttribute("aria-pressed", "true");
        }
    };

    etapas.forEach((etapa) => {
        etapa.addEventListener("click", () => activar(etapa));
        etapa.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                activar(etapa);
            }
        });
    });

    // Gráfico de barras agrupadas (QS Arte y Diseño solo usa 2 indicadores)
    const barras = (id, labels, origen, destino) => {
        const azul = "rgb(54, 162, 235)";
        const rojo = "rgb(255, 99, 132)";
        const fuente = { family: "'Bricolage Grotesque', Helvetica, Arial, sans-serif", size: 13 };

        // Escribe el valor encima de cada barra
        const valores = {
            id: "valores",
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                ctx.font = `600 15px ${fuente.family}`;
                ctx.fillStyle = "rgb(30, 30, 30)";
                ctx.textAlign = "center";
                ctx.textBaseline = "bottom";
                chart.data.datasets.forEach((ds, i) => {
                    chart.getDatasetMeta(i).data.forEach((barra, j) => {
                        ctx.fillText(String(ds.data[j]).replace(".", ","), barra.x, barra.y - 6);
                    });
                });
                ctx.restore();
            },
        };

        return new Chart(document.getElementById(id), {
            type: "bar",
            data: {
                labels: labels,
                datasets: [
                    { label: "Universidad de Chile", data: origen, backgroundColor: azul, borderRadius: 4 },
                    { label: "Politécnico de Milán", data: destino, backgroundColor: rojo, borderRadius: 4 },
                ],
            },
            plugins: [valores],
            options: {
                font: fuente,
                aspectRatio: 1.25,
                categoryPercentage: 0.7,
                barPercentage: 0.9,
                layout: { padding: { top: 24 } },
                scales: {
                    y: {
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 20 },
                        grid: { color: "rgba(0, 0, 0, 0.08)" },
                        border: { display: false },
                        title: { display: true, text: "Puntaje QS (0 a 100)" },
                    },
                    x: { grid: { display: false } },
                },
                plugins: {
                    legend: { position: "bottom", labels: { usePointStyle: true, pointStyle: "rectRounded", padding: 18 } },
                    tooltip: { enabled: false },
                },
            },
        });
    };

    // Gráficos de radar (requiere Chart.js)
    const radar = (id, labels, origen, destino) =>
        new Chart(document.getElementById(id), {
            type: "radar",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: "Universidad de Chile",
                        data: origen,
                        borderColor: "rgb(54, 162, 235)",
                        backgroundColor: "rgba(54, 162, 235, 0.2)",
                    },
                    {
                        label: "Politécnico de Milán",
                        data: destino,
                        borderColor: "rgb(255, 99, 132)",
                        backgroundColor: "rgba(255, 99, 132, 0.2)",
                    },
                ],
            },
            options: { scales: { r: { min: 0, max: 100 } } },
        });

    if (typeof Chart === "undefined") {
        console.warn("Chart.js no cargó: revisa tu conexión a internet.");
    } else {
        radar(
            "comparaUniversidades",
            [
                "Reputación académica",
                "Reputación entre empleadores",
                "Relación académicos-estudiantes",
                "Citas por académico",
                "Académicos internacionales",
                "Estudiantes internacionales",
                "Red internacional de investigación",
                "Resultados de empleabilidad",
                "Sostenibilidad",
            ],
            [92.0, 85.1, 9.9, 16.0, 10.6, 8.2, 76.8, 95.7, 66.4],
            [84.5, 93.6, 8.9, 54.2, 75.9, 72.9, 84.2, 66.3, 86.2]
        );
        barras(
            "comparaEscuelas",
            ["Reputación académica (90 %)", "Reputación entre empleadores (10 %)"],
            [52.5, 78.5],
            [82.8, 87.4]
        );
    }

    // Mapa (requiere Leaflet)
    if (typeof L === "undefined") {
        console.warn("Leaflet no cargó: revisa tu conexión a internet.");
        return;
    }
    const map = L.map("map").setView([45.478031, 9.227319], 5);

    L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 16, attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ" }
    ).addTo(map);

    L.marker([45.478031, 9.227319])
        .addTo(map)
        .bindPopup("<b>Politécnico de Milán</b>")
        .openPopup();
});
