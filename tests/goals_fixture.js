const cp=(t,kw)=>({id:'cp_'+t.slice(0,8).replace(/\W/g,''),text:t,done:false,link:kw?{src:'mention',keywords:kw,since:0}:null});
module.exports=[
 {id:'g1',title:'Research and Visit one property',cat:'Business & Finance',checkpoints:[cp('Research'),cp('Visit'),cp('Test Numbers'),cp('Review')]},
 {id:'g2',title:'Read 4 books',cat:'Personal Development / 1% Mode',checkpoints:[cp('1 read'),cp('2 read'),cp('3 read'),cp('4 read')]},
 {id:'g3',title:'Fully Website business developed',cat:'Business & Finance',checkpoints:[cp('10 sold'),cp('20 sold'),cp('30 sold'),cp('Taxes settled')]},
 {id:'g4',title:'Poubel Silver Tax-Optimiser Set',cat:'Future Dream Purchases',checkpoints:[]},
 {id:'g5',title:'20K months consistent',cat:'Business & Finance',checkpoints:[cp('5k'),cp('10k'),cp('15k')]},
 {id:'g6',title:'Northmark to $5k Monthly Revenue',cat:'Business & Finance',checkpoints:[cp('Close first paying client'),cp('build to 2 to 3 new clients per month'),cp('stack 3+ retainers at $500 each'),cp('hit $5k month before end of year')]},
 {id:'g7',title:'Build AI Agent That Works While You Sleep',cat:'Business & Finance',checkpoints:[cp('Complete Claude Code fundamentals'),cp('build first n8n workflow'),cp('automate one Northmark process'),cp('deploy something that runs without you')]},
 {id:'g8',title:'Make McMaster Varsity Soccer Roster',cat:'Athletic',checkpoints:[cp('Highlight reel built and sent to coach'),cp('follow up and establish relationship'),cp('attend any trial or ID camp'),cp('on roster by September 2026')]},
 {id:'g9',title:'Best Physical Shape of Your Life by September',cat:'Athletic',checkpoints:[cp('Running programme — speed and sprint stamina'),cp('gym from September at university'),cp('conditioning benchmarks set now and retested at university')]},
 {id:'g10',title:'$20k in Investing Accounts by Year End',cat:'Business & Finance',checkpoints:[cp('TFSA contributions monthly'),cp('FHSA contributions monthly'),cp('track total quarterly'),cp('hit $20k by December')]},
 {id:'g11',title:'Morning Routine at 5:30am — Automatic',cat:'Personal Development / 1% Mode',checkpoints:[cp('Hold 6am through summer'),cp('shift to 5:45am at university start'),cp('lock 5:30am by November'),cp('automatic by December')]},
 {id:'g12',title:'Meditation Every Morning — Unbreakable',cat:'Personal Development / 1% Mode',checkpoints:[cp('Unbroken through summer'),cp('carry streak into university'),cp('rebuild if broken within 48 hours'),cp('by December it is identity not habit')]},
 {id:'g13',title:'Read Every Business and Self Improvement Book You Can',cat:'Personal Development / 1% Mode',checkpoints:[cp('One book per month minimum'),cp('write one paragraph summary after each'),cp('10 books minimum by year end')]},
 {id:'g14',title:'Reach Complete Stoicism and Commanding Presence',cat:'Personal Development / 1% Mode',checkpoints:[cp('Emotional reactions no longer affect output'),cp('well-spoken and composed in every room'),cp('process setbacks without dwelling'),cp('magnetic and unhurried in social settings'),cp('anonymous daily reading or reflection practice')]},
 {id:'g15',title:'Discipline Locked All Year — Lifestyle Standard',cat:'Lifestyle & Health',checkpoints:[cp('Phone under 4 hours daily by university'),cp('full recovery protocol 25 days per month'),cp('clean diet cooking own meals at university'),cp('no week goes by without the routine intact')]},
 {id:'g16',title:'Claude Code Deep Dive — Build Something Real',cat:'Business & Finance',checkpoints:[cp('Complete structured learning session'),cp('build first working n8n workflow'),cp('connect Claude to one automated task'),cp('deploy something that runs without you')]},
 {id:'g17',title:'Build and Start Running Programme',cat:'Athletic',checkpoints:[cp('Research sprint and conditioning programme'),cp('write the weekly structure'),cp('complete first run by end of week 2'),cp('run consistently weeks 3 and 4')]},
 {id:'g18',title:'Read 8 to 10 Nights This Month',cat:'Personal Development / 1% Mode',link:{src:'mention',keywords:['read','nights'],since:0},checkpoints:[cp('Fixed slot after swim or wind-down'),cp('15 pages minimum per session')]},
 {id:'g19',title:'Phone Under 5 Hours Daily',cat:'Lifestyle & Health',checkpoints:[cp('DND during all sessions and work blocks'),cp('track screen time every Sunday'),cp('cut 15 min per week')]},
 {id:'g20',title:'Recovery Protocol — 20 of 31 Days',cat:'Lifestyle & Health',link:{src:'mention',keywords:['recovery','protocol'],since:0},checkpoints:[cp('Cold shower daily'),cp('Normatec or massage gun post-training'),cp('magnesium nightly')]}
];
