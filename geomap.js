function loadTopo() {
    return d3.json("./topo.json").catch(() => d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"));
}
Promise.all([
    loadTopo(),
    d3.csv("./cities.csv").catch(() => d3.csv("https://raw.githubusercontent.com/jasperdebie/VisInfo/master/us-state-capitals.csv")),
    d3.csv("./states.csv")
]).then((data) => {
    const topology = data[0];
    const cities = data[1];
    const states = data[2];
    console.log(data);
    const stateDictionary = new Map();
    states.forEach(state => stateDictionary.set(
    state.State, +state["2018 Population"]
));
    const blues = d3.scaleSequential().domain(d3.extent(stateDictionary.values())).range(["white", "steelblue"]);
    const topo = topojson.feature(topology, topology.objects.states);
    console.log(topo);
    const projection = d3.geoAlbersUsa().scale(1000).translate([480, 280]);
    const path = d3.geoPath().projection(projection);
    const svg = d3.select("#geomap").append("g");
    svg.selectAll("path").data(topo.features).join("path")
        .attr("d", path)
        .attr("fill", d => stateDictionary.has(d.properties.name) ? blues(stateDictionary.get(d.properties.name)) : "whitesmoke")
        .attr("stroke", "black").attr("stroke-width", "1px");
    function location(d) {
        const row = Object.fromEntries(Object.entries(d).map(([k,v]) => [k.toLowerCase().trim(), v]));
        return projection([+(row.longitude ?? row.lon ?? row.lng ?? row.long), +(row.latitude ?? row.lat)]);
    }
    svg.selectAll("circle").data(cities.filter(d => { const p = location(d); return p && p.every(Number.isFinite); })).join("circle")
        .attr("cx", d => location(d)[0]).attr("cy", d => location(d)[1])
        .attr("r", 4).attr("fill", "firebrick").attr("opacity", 0.65);
}).catch(error => { console.error(error); document.getElementById("error").textContent = "Unable to load data: " + error.message; });
