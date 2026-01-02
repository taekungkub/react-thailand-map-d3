// src/components/FranceMap.js
import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import MAP from "./samui.json";

const FranceMap = () => {
  const svgRef = useRef();
  const [selectedRegion, setSelectedRegion] = useState(null);

  useEffect(() => {
    const width = 800;
    const height = 600;

    const svg = d3
      .select(svgRef.current)
      .attr("width", width)
      .attr("height", height);

    let defs = svg.select("defs");
    if (defs.empty()) {
      defs = svg.append("defs");
    }
    // ลบ filter เดิมก่อน (ถ้ามี) เพื่อไม่ให้ซ้ำ
    defs.selectAll("filter").remove();

    defs
      .append("filter")
      .attr("id", "yellow-shadow-left")
      .attr("height", "130%")
      .append("feDropShadow")
      .attr("dx", -5) // เลื่อน shadow ไปซ้าย
      .attr("dy", 5)
      .attr("stdDeviation", 0) // เบลอน้อยลงมาก (แทบไม่ฟุ้ง)
      .attr("flood-color", "#fcd600")
      .attr("flood-opacity", 1); // ความเข้มสูงสุด (ไม่โปร่งใส)

    const geoData = MAP; // imported GeoJSON

    const projection = d3.geoMercator().fitSize([width, height], geoData);
    const path = d3.geoPath().projection(projection);

    svg.selectAll("path").remove();

    svg
      .selectAll("path")
      .data(geoData.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .attr("fill", (d) =>
        d.properties.GID_3 === selectedRegion ? "#1c4e83" : "#ddd"
      )
      .attr("filter", (d) =>
        d.properties.GID_3 === selectedRegion
          ? "url(#yellow-shadow-left)"
          : null
      )
      .on("mouseover", function () {
        d3.select(this).attr("fill", "#1c4e83");
      })
      .on("mouseout", function (event, d) {
        const isSelected = d.properties.GID_3 === selectedRegion;
        d3.select(this)
          .attr("fill", isSelected ? "#1c4e83" : "#ddd")
          .attr("filter", isSelected ? "url(#yellow-shadow-left)" : null);
      })
      .on("click", (event, d) => {
        setSelectedRegion(d.properties.GID_3);
        onClicked(d);
      });
  }, [selectedRegion]);

  function onClicked(d) {
    console.log("Region clicked:", d?.properties?.GID_3);
  }

  return (
    <div>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default FranceMap;
