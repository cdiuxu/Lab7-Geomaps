function loadTopo() {
    return d3.json("./topo.json").catch(() => d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"));
}
loadTopo().then((topology) => {
    const topo = topojson.feature(topology, topology.objects.states);
    console.log(topo);
    const projection = d3.geoAlbersUsa().scale(1000).translate([480, 280]);
    const path = d3.geoPath().projection(projection);
    const svg = d3.select("#geomap").append("g");
    svg.selectAll("path").data(topo.features).join("path")
        .attr("d", path)
        .attr("fill", "whitesmoke")
        .attr("stroke", "black").attr("stroke-width", "1px");
}).catch(error => { console.error(error); document.getElementById("error").textContent = "Unable to load data: " + error.message; });
