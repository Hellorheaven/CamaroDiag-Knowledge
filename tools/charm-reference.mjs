// CHARM public source locator, not a copied manual or an ECU command catalogue.
// No network access, no private vehicle identifiers, no scraping or redistribution.
const base='https://charm.li/Chevrolet/2012/Camaro%20V6-3.6L/';
const repair=base+'Repair%20and%20Diagnosis/';
const dtcRoot=repair+'A%20L%20L%20%20Diagnostic%20Trouble%20Codes%20%28%20DTC%20%29/Testing%20and%20Inspection/';
const verifiedOn='2026-12-11';
const links=[
    ['manual','manual',base,null,'index'],
    ['diagnostic-index','diagnostic',repair,null,'index'],
    ['bulletins','bulletin',repair+'Technical%20Service%20Bulletins/',null,'search-index'],
    ['engine-description','engine',repair+'Engine%2C%20Cooling%20and%20Exhaust/Engine/Description%20and%20Operation/',null,'search-index'],
    ['instrument-cluster','odometer',repair+'Instrument%20Panel%2C%20Gauges%20and%20Warning%20Indicators/Description%20and%20Operation/Instrument%20Cluster/',null,'search-index'],
    ['information-bus','network',repair+'Diagrams/Electrical%20Diagrams/Powertrain%20Management/Information%20Bus/',null,'search-index'],
    ['oil-pressure','engine',repair+'Engine%2C%20Cooling%20and%20Exhaust/Engine/Testing%20and%20Inspection/Component%20Tests%20and%20General%20Diagnostics/Oil%20Pressure%20Diagnosis%20and%20Testing/',null,'search-index'],
    ...['P0017','P0430','P0521','P135B','B3806','B3220','B0079','U1510'].map(code=>[
        'dtc-'+code.toLowerCase(),'dtc',dtcRoot+code[0]+'%20Code%20Charts/'+code+'/',code,'search-index'])
];
const normal=value=>typeof value==='string'?value.trim().toUpperCase():'';
// Exact catalog variant only. Unknown or different variant gets no inferred link.
// An indexed page is not a validated repair or an authorization to act.
export function findCharmReferences(query={}) {
    if(normal(query.make)!=='CHEVROLET'||normal(query.model)!=='CAMARO'||
        query.year!==2012||!['LFX','V6-3.6L'].includes(normal(query.engine)))return [];
    const code=normal(query.dtc);
    const topic=normal(query.topic).toLowerCase();
    if(code&&!/^[PBCU][0-3][0-9A-F]{3}$/.test(code))return [];
    return links.filter(row=>code?row[3]===code:(!topic||row[1]===topic))
        .map(([id,topic,url,dtc,status])=>({
            id:'charm.camaro.2012.lfx.'+id,provider:'Operation CHARM',topic,url,dtc,
            scope:{make:'Chevrolet',model:'Camaro',year:2012,engine:'LFX'},
            indexed_on:verifiedOn,source_status:status,content_imported:false,
            redistribution_rights:'not_established',vehicle_verified:false,execution_authorized:false,
            access:'user_initiated_external_reference'
        }));
}
