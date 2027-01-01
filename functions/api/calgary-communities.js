/* EquityClimb Calgary community boundary proxy.
 * Original: City of Calgary Open Data https://data.calgary.ca/d/ab7m-fwn6
 * Fallback: public ArcGIS-hosted Calgary boundary layer (older 2025 revision).
 * Geography ONLY. Never treat a polygon as verified MLS community statistics.
 */
export async function onRequestGet({request}) {
  const sources = [
    {name:"City of Calgary Open Data (Dec 2026)",url:"https://data.calgary.ca/resource/ab7m-fwn6.geojson?%24limit=500"},
    {name:"Calgary community boundary ArcGIS service (2025 backup)",url:"https://services.arcgis.com/xYjDUN35YwdCEcMm/ArcGIS/rest/services/Community_Boundaries_LC/FeatureServer/0/query?where=1%3D1&outFields=name%2Ccomm_code%2Cclass%2Csector&returnGeometry=true&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.00012&f=geojson"}
  ];
  for (const source of sources) {
    try {
      const res=await fetch(source.url,{headers:{accept:"application/geo+json,application/json"},signal:AbortSignal.timeout(16000),cf:{cacheTtl:86400,cacheEverything:true}});
      if (!res.ok) continue;
      const j=await res.json();
      const features=(j.features||[]).filter(f=>f?.geometry?.coordinates&&(f?.properties?.name||f?.properties?.NAME));
      if(j.type!=="FeatureCollection"||features.length<200) continue;
      const normalized=features.map(f=>({
        type:"Feature",
        id:f.id||f.properties.comm_code||f.properties.COMM_CODE||f.properties.name||f.properties.NAME,
        properties:{
          name:String(f.properties.name||f.properties.NAME),
          code:String(f.properties.comm_code||f.properties.COMM_CODE||""),
          classification:String(f.properties.class||f.properties.CLASS||""),
          sector:String(f.properties.sector||f.properties.SECTOR||"")
        },
        geometry:f.geometry
      }));
      const payload={type:"FeatureCollection",features:normalized,metadata:{
        source:source.name,sourceUrl:source.url,licensedUnder:"Open Government Licence – City of Calgary",
        retrievedAt:new Date().toISOString(),totalPolygons:normalized.length,availableSalesData:false
      }};
      return new Response(JSON.stringify(payload),{headers:{"content-type":"application/geo+json; charset=utf-8","cache-control":"public, max-age=86400, stale-while-revalidate=604800","x-content-type-options":"nosniff"}});
    } catch (e){ /* next source */ }
  }
  return new Response(JSON.stringify({error:"Official Calgary boundary sources could not be loaded. No inferred map drawn.",source:"https://data.calgary.ca/d/ab7m-fwn6"}),{status:503,headers:{"content-type":"application/json","cache-control":"no-store"}});
}
