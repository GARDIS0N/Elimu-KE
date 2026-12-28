/* Blueprints: Senior School Social Sciences, Arts & Sports Science, and TVET pathway areas. Sample content. */

import { ls, ss, st, type StrandSpec, type SubjectSpec } from '../curriculum-kit'

type G = 10 | 11 | 12

function historyStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Historical Sources and Early Societies', 'How we study the past and the earliest societies.', [
        ss('Sources and methods', [
          ls('Sources of historical information', 'Identify and evaluate sources of historical information.', 'Historians use written records, oral traditions, archaeology and artefacts as sources. Each source must be examined for reliability and bias.', ['Distinguish primary and secondary sources', 'Give examples of oral and archaeological sources', 'Explain why a historian must evaluate sources']),
        ]),
        ss('Early societies', [
          ls('Early human societies and technology', 'Describe how early human societies lived and developed technology.', 'Early humans lived as hunters and gatherers before developing farming, pottery and metal tools. These changes transformed how people lived.', ['Describe the shift from hunting and gathering to farming', 'Name early technologies such as stone tools and iron working', 'Explain the effects of farming on settlement']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Colonialism, Nationalism and Independence', 'Kenya and Africa in the twentieth century.', [
        ss('Colonial rule and resistance', [
          ls('The Scramble for Africa and colonial rule in Kenya', 'Explain the partition of Africa and the nature of colonial rule in Kenya.', 'European powers divided Africa at the Berlin Conference of 1884–85. Colonial rule in Kenya changed land ownership, labour and administration.', ['State the main decisions of the Berlin Conference', 'Describe how colonial administration worked in Kenya', 'Explain the effects of colonial land policies on Africans']),
        ]),
        ss('Nationalism and independence', [
          ls('Kenya: nationalism and independence', 'Describe the rise of nationalism and the journey to independence.', 'Africans resisted colonial rule through protests, political movements and armed struggle. Kenya became independent on 12 December 1963.', ['Name key leaders of Kenyan nationalism', 'Describe the causes of the Mau Mau uprising', 'Outline the steps leading to independence in 1963']),
        ]),
      ]),
    ]
  }
  return [
    st('Governance and Contemporary Africa', 'Constitutional development and Africa in the world.', [
      ss('Kenya\'s constitutional journey', [
        ls('Government and constitutional development in Kenya', 'Trace constitutional changes in Kenya from independence to the 2010 Constitution.', 'Kenya has had several constitutions since independence. The 2010 Constitution introduced devolution and an expanded Bill of Rights.', ['Describe features of the 1963 and 2010 constitutions', 'Explain why constitutional reforms were needed', 'Outline the structure of the national government']),
      ]),
      ss('Africa and the world', [
        ls('Pan-Africanism and regional integration', 'Explain Pan-Africanism and regional cooperation in Africa.', 'Pan-Africanism promoted solidarity among African peoples. Regional bodies such as the African Union and EAC foster political and economic cooperation.', ['Define Pan-Africanism', 'State the objectives of the African Union', 'Describe the benefits of the East African Community']),
        ls('Historical research and project work', 'Plan and carry out a small historical research project.', 'Historical research involves forming a question, gathering and analysing sources, and presenting findings honestly.', ['Formulate a research question', 'Collect and analyse at least three sources', 'Present findings with references']),
      ]),
    ]),
  ]
}

function geographyStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Physical Geography and Map Work', 'Climate, vegetation and map skills.', [
        ss('Climate and vegetation', [
          ls('Climate zones and vegetation of Kenya', 'Describe the main climate zones and vegetation types in Kenya.', 'Kenya\'s climate ranges from humid coastal and highland areas to dry semi-arid and arid lowlands. Vegetation reflects rainfall and temperature.', ['Identify the main climate zones of Kenya', 'Relate vegetation types to rainfall', 'Explain how altitude affects temperature']),
          ls('Factors influencing climate', 'Explain factors that influence climate.', 'Latitude, altitude, distance from the sea, ocean currents and relief influence temperature and rainfall.', ['Explain how latitude affects temperature', 'Describe the rain shadow effect', 'Relate ocean currents to coastal climate']),
        ]),
        ss('Map work and statistics', [
          ls('Map reading, bearing and scale', 'Use maps to calculate bearing, distance and gradient.', 'Maps use scale, grid references and symbols to represent places. Bearings are measured clockwise from north.', ['Calculate a three-figure bearing', 'Compute gradient from contour values', 'Interpret a topographical map extract']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Human Geography', 'Population, settlement and economic activities.', [
        ss('Population and settlement', [
          ls('Population distribution and growth', 'Describe population distribution, growth and settlement patterns.', 'Population distribution is influenced by climate, relief, soils and economic opportunities. Settlement can be rural or urban, nucleated or dispersed.', ['Explain factors affecting population distribution in Kenya', 'Distinguish birth rate, death rate and natural increase', 'Compare rural and urban settlement patterns']),
        ]),
        ss('Economic activities', [
          ls('Agriculture, industry and tourism in Kenya', 'Describe major economic activities and their importance.', 'Agriculture, manufacturing, tourism and services contribute to Kenya\'s economy and employment.', ['Describe the main agricultural systems in Kenya', 'Explain factors favouring tourism in Kenya', 'Discuss challenges facing industry']),
          ls('Urbanisation and its effects', 'Explain urbanisation and its effects on people and the environment.', 'Urbanisation is the increase in the proportion of people living in towns and cities. It creates opportunities and challenges such as housing shortages and pollution.', ['Define urbanisation', 'Describe push and pull factors of rural–urban migration', 'Suggest solutions to urban challenges']),
        ]),
      ]),
    ]
  }
  return [
    st('Environmental and Regional Geography', 'Managing environments and trade.', [
      ss('Environmental management', [
        ls('Environmental degradation and conservation', 'Describe causes of environmental degradation and conservation measures.', 'Deforestation, soil erosion, pollution and desertification degrade the environment. Conservation and sustainable land-use practices protect it.', ['Identify major environmental problems in Kenya', 'Explain causes of soil erosion', 'Suggest conservation practices for a local area']),
      ]),
      ss('Trade and fieldwork', [
        ls('Regional and international trade', 'Describe trade in Kenya and the East African region.', 'Trade involves the exchange of goods and services. Kenya trades within the region and internationally, earning foreign exchange from exports.', ['Distinguish imports from exports', 'Name Kenya\'s main exports and trading partners', 'Explain the benefits and challenges of regional trade']),
        ls('Fieldwork and statistical methods in geography', 'Collect, present and analyse geographical data.', 'Geographers use observation, questionnaires, measurement and maps in fieldwork. Data is presented using graphs, maps and charts.', ['Identify a suitable fieldwork site and method', 'Present data using a suitable graph', 'Draw conclusions supported by data']),
      ]),
    ]),
  ]
}

function businessStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Business Environment and Enterprise', 'Understanding business and entrepreneurship.', [
        ss('Business basics', [
          ls('Business and its environment', 'Describe business activities and the factors in the business environment.', 'A business produces or sells goods and services to satisfy needs. Businesses operate within economic, legal, social and technological environments.', ['Define business and its main activities', 'Distinguish goods from services', 'Explain how the business environment affects decisions']),
          ls('Entrepreneurship and business ideas', 'Identify entrepreneurial qualities and generate business ideas.', 'Entrepreneurs identify opportunities and take calculated risks to create value. Viable business ideas solve a real problem for customers.', ['Name qualities of a successful entrepreneur', 'Generate and screen business ideas', 'Explain why a business plan is useful']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Finance, Marketing and Accounting Basics', 'Managing money and customers.', [
        ss('Business finance and marketing', [
          ls('Sources of business finance', 'Distinguish sources of short-term and long-term finance.', 'Businesses raise capital from owners, loans, trade credit and retained profits. Short-term finance covers daily needs while long-term finance funds assets.', ['Distinguish short-term from long-term finance', 'Give examples of internal and external sources', 'Explain the cost of borrowing']),
          ls('The marketing mix', 'Explain product, price, place and promotion decisions.', 'The marketing mix combines product, price, place and promotion to satisfy customers profitably. Each element must target the right customer group.', ['Define the marketing mix', 'Explain factors influencing price', 'Suggest a promotion strategy for a small business']),
        ]),
        ss('Accounting basics', [
          ls('Double entry and simple financial statements', 'Record simple transactions and prepare basic statements.', 'Every transaction has a debit and a credit entry. A simple income statement shows profit as income minus expenses.', ['Explain the double entry rule', 'Prepare a simple cash book', 'Calculate profit from total revenue and expenses']),
        ]),
      ]),
    ]
  }
  return [
    st('Management, Ethics and International Business', 'Leading businesses responsibly.', [
      ss('Management and law', [
        ls('Business management and planning', 'Describe functions of management and business planning.', 'Management involves planning, organising, leading and controlling resources to achieve goals. A business plan sets objectives and strategies.', ['Describe the functions of management', 'Outline the sections of a business plan', 'Explain how leadership affects performance']),
        ls('Business law and consumer protection', 'Explain legal aspects and consumer rights.', 'Businesses must follow laws on registration, taxation, contracts and product safety. Consumers have rights to safety, information and redress.', ['State reasons for registering a business', 'List consumer rights', 'Explain the role of the Competition Authority of Kenya']),
      ]),
      ss('International business', [
        ls('E-commerce and international trade', 'Describe how businesses use technology and trade across borders.', 'E-commerce allows buying and selling online, linking Kenyan businesses to wider markets. International trade involves imports, exports and customs regulations.', ['State advantages and risks of e-commerce', 'Explain the role of customs in international trade', 'Describe how a small business can sell online']),
      ]),
    ]),
  ]
}

function economicsStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Foundations of Economics', 'Scarcity, choices and markets.', [
        ss('Basic concepts', [
          ls('Scarcity, choice and opportunity cost', 'Explain the economic problem and opportunity cost.', 'Resources are limited while wants are unlimited, so people and societies must choose. Opportunity cost is the next best alternative forgone.', ['Define scarcity and choice', 'Calculate simple opportunity cost situations', 'Distinguish microeconomics from macroeconomics']),
        ]),
        ss('Demand and supply', [
          ls('Demand, supply and market equilibrium', 'Explain how demand and supply determine price.', 'Demand is the quantity buyers are willing and able to buy at a price; supply is the quantity sellers offer. Equilibrium occurs where they are equal.', ['State the law of demand and supply', 'Draw demand and supply curves', 'Explain how a shortage or surplus adjusts to equilibrium']),
          ls('Price elasticity of demand and supply basics', 'Explain elasticity and its determinants.', 'Elasticity measures how much quantity responds to a change in price. Necessities tend to be inelastic while luxuries are more elastic.', ['Define price elasticity of demand', 'Give examples of elastic and inelastic goods', 'Explain how elasticity affects total revenue']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Macroeconomics and Money', 'National income, inflation and banking.', [
        ss('National income', [
          ls('National income and its measurement', 'Define GDP, GNP and national income.', 'Gross domestic product measures the value of final goods and services produced in a country in a year. National income includes income earned by residents.', ['Define GDP and GNP', 'Describe the output, income and expenditure approaches', 'Distinguish nominal from real GDP']),
          ls('Inflation, unemployment and economic growth', 'Explain inflation, unemployment and their effects.', 'Inflation is a sustained rise in the general price level. Unemployment occurs when people willing and able to work cannot find jobs.', ['Define inflation and unemployment', 'Name types of inflation and unemployment', 'Explain the effects of inflation on households and savers']),
        ]),
        ss('Money and banking', [
          ls('Money, banking and the Central Bank of Kenya', 'Describe money, banks and monetary policy.', 'Money is anything generally accepted as a medium of exchange. The Central Bank of Kenya regulates banks and manages monetary policy.', ['State the functions of money', 'Distinguish commercial banks from the Central Bank', 'Describe tools of monetary policy such as the base rate']),
        ]),
      ]),
    ]
  }
  return [
    st('Public Finance, Trade and Development', 'Government, trade and the economy.', [
      ss('Public finance', [
        ls('Public expenditure, taxation and budgeting', 'Explain how governments raise and spend money and plan budgets.', 'Governments raise revenue through taxes and borrow to fund services. A budget sets out planned revenue and expenditure for a period.', ['Distinguish direct from indirect taxes', 'State principles of a good tax system', 'Explain the difference between a surplus, balanced and deficit budget']),
      ]),
      ss('International trade and development', [
        ls('International trade and balance of payments', 'Explain trade, exchange rates and the balance of payments.', 'Countries trade to obtain goods they cannot produce cheaply. Exchange rates affect import prices and export competitiveness.', ['Explain absolute and comparative advantage', 'Define balance of trade and current account', 'Describe how exchange rates are determined in a managed float system']),
        ls('Economic development and the Kenyan economy', 'Discuss indicators and challenges of development.', 'Economists use measures such as GDP per capita, life expectancy and literacy. Kenya\'s development agenda includes economic growth, food security and job creation.', ['Distinguish economic growth from development', 'Give examples of development indicators', 'Describe challenges facing the Kenyan economy']),
      ]),
    ]),
  ]
}

function literatureStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Genres and Oral Literature', 'Reading and appreciating literature.', [
        ss('Genres and reading', [
          ls('Reading poetry, prose and drama', 'Identify features of poetry, prose and drama.', 'Poetry uses condensed, figurative language, prose tells stories in paragraphs and drama is written to be performed.', ['Identify the three main literary genres', 'Name features of each genre', 'Respond personally to a text with reasons']),
          ls('Oral literature: forms and functions', 'Describe forms and functions of oral literature.', 'Oral literature includes narratives, songs, riddles, proverbs and poetry passed on by word of mouth. It preserves history, values and education.', ['Identify forms of oral literature', 'Explain the functions of oral literature in society', 'Collect one example from your community']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Close Study of Texts', 'Novel, drama and poetry.', [
        ss('Analysing texts', [
          ls('Character, plot and theme in the novel', 'Analyse character, plot and theme in a novel.', 'Characters drive the plot through their decisions and conflicts. Themes are the central ideas the author explores.', ['Describe a main character with evidence', 'Outline the plot structure', 'Identify major themes and support them with quotations']),
          ls('Tone, imagery and poetic devices', 'Analyse poetic devices and tone.', 'Poets use imagery, metaphor, personification, rhyme and rhythm to create effect and meaning.', ['Identify imagery in a poem', 'Explain the effect of a simile or metaphor', 'Describe the tone of a poem']),
        ]),
      ]),
    ]
  }
  return [
    st('Criticism and Creative Writing', 'Writing about and writing literature.', [
      ss('Criticism and writing', [
        ls('Writing a literary essay', 'Write a literary essay supported by evidence.', 'A literary essay presents a clear argument about a text and supports it with quotations and analysis.', ['Write a focused thesis statement', 'Use quotations to support points', 'Link evidence to your argument']),
        ls('Creative writing workshop', 'Write and revise a short creative piece.', 'Creative writing uses observation, imagination and revision. Feedback from peers helps improve clarity and style.', ['Draft a short story or poem', 'Use figurative language and varied sentences', 'Revise based on feedback']),
      ]),
    ]),
  ]
}

function musicStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Theory and Performance', 'Notation, scales and performing.', [
        ss('Music theory', [
          ls('Staff notation and rhythm', 'Read and write notes on the staff.', 'The staff uses five lines to show pitch. Note values such as quavers, crotchets and minims show duration.', ['Name notes on the treble staff', 'Clap and notate simple rhythm patterns', 'Explain the difference between time signatures 2/4, 3/4 and 4/4']),
          ls('Scales, intervals and key signatures basics', 'Identify major scales, intervals and key signatures.', 'A major scale follows the pattern tone–tone–semitone–tone–tone–tone–semitone. Key signatures show which notes are sharp or flat.', ['Write a C major scale', 'Name intervals such as a major third', 'Identify key signatures for common keys']),
        ]),
        ss('Performance', [
          ls('Singing and instrument technique', 'Perform a simple piece individually or in a group.', 'Good technique includes correct posture, breathing and listening to pitch and balance.', ['Sing with accurate pitch', 'Play a simple melody accurately', 'Listen and adjust to other performers']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('African Music and Harmony', 'Traditions and harmony.', [
        ss('African music traditions', [
          ls('African music traditions and instruments', 'Describe instruments and features of African music.', 'African music uses drums, xylophones, strings, flutes and varied voices. Call-and-response and polyrhythm are common features.', ['Classify African instruments', 'Explain call-and-response singing', 'Describe the role of music in ceremonies']),
        ]),
        ss('Harmony and composition', [
          ls('Harmony: chords and simple part-writing', 'Use primary triads in harmonisation.', 'Chords are groups of notes sounding together. In a major key, the primary triads are I, IV and V.', ['Build triads on the major scale', 'Harmonise a short melody with primary triads', 'Write a simple two-part arrangement']),
        ]),
      ]),
    ]
  }
  return [
    st('Composition, Technology and Project', 'Creating and presenting music.', [
      ss('Composition and technology', [
        ls('Composing a short piece', 'Create a short composition using musical devices.', 'Composers use motive, repetition, sequence and contrast to develop ideas and create structure.', ['Develop a melodic motive', 'Use repetition and contrast', 'Write your piece in notation or record it']),
        ls('Music technology and recording basics', 'Describe basic digital music production.', 'Digital audio workstations allow recording, editing and mixing. Good recordings start with good performance and careful microphone use.', ['Name basic parts of a DAW', 'Explain multitrack recording', 'Record a short excerpt safely and legally']),
      ]),
      ss('Project', [
        ls('Music project and performance portfolio', 'Plan, rehearse and present a music project.', 'A portfolio collects your compositions, recordings and performance reflections to show growth.', ['Plan a short performance programme', 'Rehearse and record your performance', 'Write a reflection on your process']),
      ]),
    ]),
  ]
}

function fineArtStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Drawing and Painting', 'Observation and colour.', [
        ss('Drawing and colour', [
          ls('Observation drawing: still life and shapes', 'Draw objects from observation with correct proportions and shading.', 'Observation drawing develops accuracy and control. Light, shadow and proportion make drawings convincing.', ['Sketch basic shapes from observation', 'Apply tonal shading', 'Correct proportions using measuring techniques']),
          ls('Colour theory and painting techniques', 'Apply colour theory in painting.', 'Colour has hue, value and intensity. Complementary and analogous colour schemes create different moods.', ['Mix secondary and tertiary colours', 'Describe complementary colour schemes', 'Apply a painting technique such as wash or impasto']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Graphic Design and Craft', 'Design and three-dimensional work.', [
        ss('Design and craft', [
          ls('Design principles and typography', 'Apply design principles and typography in layout.', 'Balance, contrast, rhythm, emphasis and unity guide good design. Typography uses type style and spacing to communicate clearly.', ['Design a simple poster using three principles', 'Choose suitable typefaces for a message', 'Critique a design using design principles']),
          ls('Craft and three-dimensional work', 'Explore materials and techniques in 3D artwork.', 'Three-dimensional work includes sculpture, ceramics and assemblage. Form, texture, space and construction technique shape the outcome.', ['Sketch a 3D idea from two viewpoints', 'Explore one material such as clay, paper or wire', 'Document your making process']),
        ]),
      ]),
    ]
  }
  return [
    st('Portfolio and Exhibition', 'Presenting artwork professionally.', [
      ss('Portfolio', [
        ls('Building an art portfolio', 'Curate a portfolio showing range and growth.', 'A strong portfolio shows experimentation, finished work and your creative thinking process.', ['Select and order your best works', 'Write short artist statements for pieces', 'Photograph artwork clearly for digital presentation']),
        ls('Curating and presenting an exhibition', 'Plan and present an art exhibition.', 'Exhibitions need a theme, layout, labels and an audience. Presentation affects how viewers experience the artwork.', ['Plan an exhibition layout', 'Write labels and a curatorial statement', 'Invite and guide viewers during the show']),
      ]),
    ]),
  ]
}

function theatreStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Acting and Stagecraft', 'Performance fundamentals.', [
        ss('Performance basics', [
          ls('Voice, movement and improvisation', 'Develop vocal and physical performance skills.', 'Actors use voice, gesture and movement to create believable characters. Improvisation builds spontaneity and listening.', ['Project your voice clearly', 'Use posture and gesture for a character', 'Perform an improvised scene with a partner']),
          ls('Script reading and stage basics', 'Read scripts and understand basic stage areas.', 'Scripts include dialogue, stage directions and character cues. The stage is divided into areas such as centre stage and downstage.', ['Identify stage directions in a script', 'Name basic stage areas', 'Read a scene aloud with expression']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Playwriting and Directing', 'Creating theatre.', [
        ss('Creating theatre', [
          ls('Writing short scenes and plays', 'Write a short scene with conflict and clear characters.', 'A scene centres on a conflict or problem that characters try to resolve. Dialogue reveals character and moves the action.', ['Write a scene with clear setting and characters', 'Create a believable conflict', 'Use dialogue to reveal character']),
          ls('Directing and rehearsal process', 'Plan and lead a short rehearsal.', 'A director interprets the script, blocks actors and guides performances to a unified vision. Rehearsals move from read-through to run-through.', ['Prepare a rehearsal schedule', 'Block a short scene', 'Give actors constructive feedback']),
        ]),
      ]),
    ]
  }
  return [
    st('Film and Production', 'Film language and staging a production.', [
      ss('Film and production', [
        ls('Film language: shots, sound and editing', 'Describe basic shots, sound and editing techniques.', 'Filmmakers use shot sizes, camera movement, diegetic and non-diegetic sound and editing to shape meaning.', ['Identify shot sizes: wide, medium and close-up', 'Distinguish diegetic from non-diegetic sound', 'Explain how editing creates continuity']),
        ls('Staging a short production or film project', 'Plan and stage a short production or film.', 'A production needs a script, roles, a schedule, props and an audience. Safety and teamwork are essential.', ['Assign cast and crew roles', 'Create a shooting or rehearsal schedule', 'Present and evaluate the final production']),
      ]),
    ]),
  ]
}

function sportsStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Fitness and Athletics', 'Training safely and performing skills.', [
        ss('Fitness and training', [
          ls('Components of physical fitness', 'Describe health- and skill-related components of fitness.', 'Physical fitness includes cardiorespiratory endurance, strength, flexibility, power, agility and coordination.', ['Name components of physical fitness', 'Test one component, such as flexibility or endurance', 'Explain why warm-up and cool-down are needed']),
          ls('Training principles and injury prevention', 'Apply training principles and prevent injuries.', 'Overload, progression and specificity make training effective. Proper technique, hydration and rest reduce injuries.', ['Explain the FITT principle', 'Design a weekly warm-up routine', 'State first aid steps for a sprain']),
        ]),
        ss('Athletics and games', [
          ls('Sprint starts and relay changeovers', 'Demonstrate sprint starts and baton changeovers.', 'A good start and efficient baton changeover improve sprint and relay performance.', ['Demonstrate set position and drive phase', 'Pass the baton within the exchange zone', 'Step through a basic hurdles safety routine']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Sports Science and Officiating', 'Fueling performance and fair play.', [
        ss('Sports science', [
          ls('Energy systems and nutrition for sport', 'Describe energy systems and nutrition for athletes.', 'Short bursts of activity use the ATP-CP and anaerobic systems, while longer activity relies on aerobic respiration. Athletes need balanced meals and adequate water.', ['Explain aerobic and anaerobic energy production', 'Plan a pre-exercise and recovery meal', 'Describe hydration needs during exercise']),
        ]),
        ss('Coaching and officiating', [
          ls('Basic coaching and fair play', 'Apply basic coaching and team management skills.', 'Coaches plan sessions, give clear instructions and create a positive environment. Fair play and inclusion build character.', ['Plan a short training session', 'Give clear, positive feedback', 'Check the safety of equipment and facilities']),
          ls('Rules and officiating in a selected game', 'Apply the rules of a selected game as a player or official.', 'Officials ensure games are safe and fair by applying rules consistently and managing play.', ['State key rules of a selected game', 'Demonstrate basic officiating signals', 'Resolve a simple dispute fairly']),
        ]),
      ]),
    ]
  }
  return [
    st('Sports Leadership and Careers', 'Leading and building a career in sport.', [
      ss('Leadership and careers', [
        ls('Organising a school sports event', 'Plan and run a small sports event.', 'Events need planning, fixtures, officials, safety and first aid. Reviewing the event helps improve next time.', ['Draw a simple fixture for a tournament', 'List safety and first aid requirements', 'Assign roles for the event team']),
        ls('Careers and entrepreneurship in sports', 'Explore careers and business opportunities in sports.', 'Sports careers include coaching, officiating, sports science, journalism, fitness training and sports business.', ['Name four careers in sports', 'Describe the qualifications for one sports career', 'Outline a simple sports business or service idea']),
      ]),
    ]),
  ]
}

function automotiveStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Engine Systems and Safety', 'How engines work and working safely.', [
        ss('Engine and workshop basics', [
          ls('Engine parts and four-stroke cycle', 'Identify engine components and describe the four strokes.', 'A four-stroke petrol engine works through induction, compression, power and exhaust strokes. Pistons, valves and a crankshaft convert the energy into rotation.', ['Name the main parts of a petrol engine', 'Describe the four strokes in order', 'Explain the role of the spark plug']),
          ls('Workshop safety and tools', 'Apply safety rules and use automotive hand tools.', 'Workshops have hazards such as moving parts, hot surfaces, fuel and heavy equipment. We use the right tool and PPE for each task.', ['List workshop hazards and safety rules', 'Name common automotive hand tools and their uses', 'Demonstrate safe lifting of a vehicle with a jack and stands']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Transmission and Steering', 'Drivetrain, steering and service.', [
        ss('Drivetrain and chassis', [
          ls('Clutch and gearbox basics', 'Describe how a clutch and manual gearbox transmit power.', 'The clutch connects and disconnects the engine from the gearbox smoothly. Gears change torque and speed.', ['Explain the purpose of the clutch', 'Name the parts of a single-plate clutch', 'Describe the power flow through gears']),
          ls('Steering and suspension basics', 'Describe steering and suspension components and their functions.', 'Steering directs the wheels while suspension absorbs shocks and keeps wheels in contact with the road.', ['Name the main steering components', 'Describe the function of springs and shock absorbers', 'State signs of worn suspension']),
        ]),
        ss('Service and diagnostics', [
          ls('Routine service and fault diagnosis', 'Carry out a routine service and describe fault diagnosis.', 'Routine service includes checking oils, filters, brakes, tyres and battery. Diagnosis follows a logical process to find the cause of a fault.', ['List items checked in a routine service', 'Explain why oil and filters are changed', 'Describe the steps in logical fault diagnosis']),
        ]),
      ]),
    ]
  }
  return [
    st('Inspection and Enterprise', 'Inspection and running a repair business.', [
      ss('Inspection and enterprise', [
        ls('Inspection and roadworthiness checks', 'Describe inspection checks for safe vehicle operation.', 'Regular inspection checks brakes, lights, tyres, steering and emissions to keep vehicles safe and environmentally sound.', ['List key roadworthiness checks', 'Explain the effects of worn brake pads', 'Describe basic emission control systems']),
        ls('Starting and running a garage business', 'Describe how to start and manage a small automotive business.', 'A garage business needs trained staff, tools, a location, capital and good customer service. Records of jobs and costs help it succeed.', ['Estimate the cost of basic garage equipment', 'Explain the importance of customer service and fair pricing', 'Keep records of jobs, parts and payments']),
      ]),
    ]),
  ]
}

function constructionStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Building Materials and Safety', 'Materials, site safety and setting out.', [
        ss('Materials and site practice', [
          ls('Common building materials', 'Describe properties and uses of stones, bricks, mortar, timber and concrete.', 'Building materials are chosen for strength, durability and cost. Concrete is strong in compression and timber is versatile and light.', ['Name five building materials and their uses', 'Describe the ingredients of concrete', 'Explain why materials must be protected from rain on site']),
          ls('Site safety and personal protective equipment', 'Apply safety rules on a construction site.', 'Construction sites have hazards from heights, tools, materials and machinery. PPE and site rules reduce injury.', ['Name PPE used on a building site', 'List five site safety rules', 'Describe how to handle and stack materials safely']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Concrete, Masonry and Plumbing', 'Building work skills.', [
        ss('Concrete and masonry work', [
          ls('Concrete mixing and curing', 'Describe mixing, placing and curing concrete.', 'Concrete is mixed from cement, sand, coarse aggregate and water. Curing keeps it moist so it gains strength.', ['State a common concrete mix ratio by volume', 'Describe the steps of mixing and placing concrete', 'Explain why curing is important']),
          ls('Building walls and plastering basics', 'Describe wall construction and plastering.', 'Walls are built by laying bricks or blocks in mortar with staggered joints for strength. Plastering protects and finishes the wall surface.', ['Explain why blocks are staggered', 'Describe how to check a wall is plumb', 'List steps in plastering a wall']),
        ]),
        ss('Plumbing and drainage basics', [
          ls('Water supply and drainage pipes', 'Describe simple water supply and drainage systems.', 'Water supply pipes carry clean water under pressure and drainage pipes remove waste water by gravity. Fittings such as traps and vents keep systems working and safe.', ['Distinguish supply from drainage pipes', 'Name common pipe materials and fittings', 'Explain the purpose of a trap in drainage']),
        ]),
      ]),
    ]
  }
  return [
    st('Estimating, Costing and Supervision', 'Measuring work and managing sites.', [
      ss('Estimating and supervision', [
        ls('Measuring and estimating building work', 'Measure quantities and estimate the cost of building work.', 'Estimating calculates the quantities and costs of materials and labour before building begins. Accurate measurement reduces waste.', ['Measure an area of wall for plastering', 'Calculate the number of blocks for a wall', 'Prepare a simple cost estimate']),
        ls('Site supervision and project costing', 'Explain how a building project is supervised and costed.', 'Supervisors plan work, check quality, manage materials and keep workers safe. Project costing tracks spending against the budget.', ['Describe duties of a site supervisor', 'Explain the purpose of a work programme', 'List ways to control costs on a site']),
      ]),
    ]),
  ]
}

function electricalStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Electrical Safety and Circuits', 'Working safely with electricity.', [
        ss('Safety, tools and circuits', [
          ls('Electrical safety and first aid', 'Apply electrical safety rules and basic first aid.', 'Electricity can shock or cause fires. We switch off and isolate power before working and never touch bare conductors with wet hands.', ['List electrical safety rules', 'Describe what to do if someone gets an electric shock', 'Explain the purpose of fuses and earthing']),
          ls('Electrical tools and test instruments', 'Use electrical tools and test instruments safely.', 'Electricians use insulated tools, multimeters, test lamps and screwdrivers. Instruments check for voltage, continuity and insulation.', ['Name common electrical tools', 'Describe how to test for continuity', 'Explain the importance of insulated tools']),
        ]),
        ss('Circuits and wiring', [
          ls('Series, parallel and domestic circuits', 'Compare series and parallel circuits and describe domestic wiring.', 'In series circuits current follows one path; in parallel circuits each component has its own branch at the same voltage. Domestic wiring uses parallel circuits so appliances work independently.', ['Compare current and voltage in series and parallel circuits', 'Explain why domestic appliances are connected in parallel', 'Describe the colour coding of wiring conductors']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Electrical Installation and Machines', 'Installing circuits and understanding machines.', [
        ss('Installation and machines', [
          ls('Wiring a simple lighting circuit', 'Describe the components and wiring of a lighting circuit.', 'A one-way lighting circuit uses a live wire through a switch to a lamp and a neutral return, with earth protection.', ['Draw a one-way lighting circuit', 'Explain the function of the switch, lamp and earth wire', 'Test a completed lighting circuit safely']),
          ls('Electric motors and transformers basics', 'Explain the principles of motors and transformers.', 'Electric motors convert electrical energy into rotation using magnetic fields. Transformers change alternating voltage using electromagnetic induction.', ['Describe the effect of a current in a magnetic field', 'State the difference between step-up and step-down transformers', 'Give a use of a transformer in power distribution']),
        ]),
        ss('Protection and testing', [
          ls('Earthing and protection devices', 'Explain earthing, fuses, MCBs and RCDs.', 'Earthing provides a safe path for fault current. Fuses and miniature circuit breakers interrupt excessive current, while RCDs detect leakage current.', ['Explain why earthing protects users', 'Compare a fuse with an MCB', 'Describe the purpose of an RCD']),
        ]),
      ]),
    ]
  }
  return [
    st('Solar PV and Maintenance', 'Renewable energy and fault finding.', [
      ss('Solar and maintenance', [
        ls('Solar photovoltaic systems', 'Describe the components of a simple solar PV system.', 'A solar PV system has panels, a charge controller, a battery, an inverter and loads. Panels convert sunlight into direct current electricity.', ['Name the components of a solar home system', 'Explain the difference between DC and AC', 'State two advantages of solar energy']),
        ls('Fault finding and maintenance', 'Apply a systematic approach to electrical maintenance.', 'Maintenance prevents faults. Fault finding checks supplies, connections, protective devices and components in a logical order.', ['List routine maintenance tasks in a building', 'Describe a logical fault-finding procedure', 'Explain the importance of service records and safety isolation']),
      ]),
    ]),
  ]
}

function hospitalityStrands(g: G): StrandSpec[] {
  if (g === 10) {
    return [
      st('Food Safety and Cookery', 'Hygienic kitchen practice and cooking methods.', [
        ss('Kitchen basics', [
          ls('Kitchen hygiene and food safety', 'Apply food safety rules in the kitchen.', 'Food handlers must wash hands, keep surfaces clean and store food at safe temperatures. Cross-contamination between raw and cooked foods must be avoided.', ['State five kitchen hygiene rules', 'Explain cross-contamination and how to prevent it', 'Describe safe storage temperatures for perishable food']),
          ls('Kitchen tools and measuring ingredients', 'Identify kitchen tools and measure ingredients accurately.', 'Accurate measuring gives consistent results. We use weighing scales, measuring jugs and spoons for different ingredients.', ['Name ten kitchen tools and their uses', 'Measure flour, sugar and liquid accurately', 'List safety rules for using knives and stoves']),
        ]),
        ss('Cookery methods', [
          ls('Boiling, steaming, frying and baking', 'Apply moist and dry cookery methods.', 'Moist methods use water or steam while dry methods use fat, hot air or a dry pan. Each method affects flavour, texture and nutrients.', ['Describe two moist and two dry methods', 'Explain the effect of heat on nutrients', 'Choose a method for a given dish and justify it']),
        ]),
      ]),
    ]
  }
  if (g === 11) {
    return [
      st('Menus, Nutrition and Service', 'Planning meals and serving guests.', [
        ss('Menu planning and service', [
          ls('Balanced menus and portion control', 'Plan balanced menus and control portion sizes.', 'A balanced menu includes foods from all nutrient groups with colour, texture and flavour variety. Portion control reduces waste and costs.', ['Plan a balanced two-course menu', 'Explain factors to consider when planning a menu', 'Calculate ingredient quantities for a given number of portions']),
          ls('Table setting and customer service', 'Set a table and provide good customer service.', 'Table setting follows a simple covers arrangement. Good service is friendly, efficient and attentive to guest needs.', ['Lay a simple table cover correctly', 'Greet guests politely and take orders accurately', 'Handle a customer complaint professionally']),
        ]),
        ss('Food storage and costing', [
          ls('Costing and food storage', 'Cost dishes and store food to reduce waste.', 'Dish costing adds the cost of ingredients and an allowance for labour and overheads to set a selling price. Proper storage keeps food safe and reduces waste.', ['Cost a simple dish from ingredient prices', 'Use the first-in-first-out rule for stock', 'Describe storage for dry, chilled and frozen foods']),
        ]),
      ]),
    ]
  }
  return [
    st('Event Catering and Enterprise', 'Catering events and running a hospitality business.', [
      ss('Events and enterprise', [
        ls('Planning and catering a small event', 'Plan and cater for a small event.', 'Event catering requires planning the menu, quantities, staff, equipment and timeline. A checklist prevents mistakes.', ['Prepare a simple event checklist', 'Choose a suitable menu for a school event', 'Estimate quantities and service equipment needed']),
        ls('Hospitality business basics', 'Describe the main hospitality business opportunities and skills.', 'Hospitality businesses include restaurants, catering units, lodges and cafés. Success depends on quality service, hygiene, costing and marketing.', ['Name hospitality business opportunities in Kenya', 'Explain why hygiene is critical in hospitality', 'Describe how to market a small catering business']),
      ]),
    ]),
  ]
}

export function seniorPathwayBlueprints(g: G): SubjectSpec[] {
  return [
    {
      key: 'history',
      name: 'History',
      description: 'Kenyan and African history, sources and research.',
      icon: 'Landmark',
      accent: 'amber',
      strands: historyStrands(g),
    },
    {
      key: 'geography',
      name: 'Geography',
      description: 'Physical, human and environmental geography with map and fieldwork skills.',
      icon: 'Map',
      accent: 'teal',
      strands: geographyStrands(g),
    },
    {
      key: 'business',
      name: 'Business Studies',
      description: 'Business environment, finance, marketing, accounting and management.',
      icon: 'Briefcase',
      accent: 'sky',
      strands: businessStrands(g),
    },
    {
      key: 'economics',
      name: 'Economics',
      description: 'Microeconomics, macroeconomics, public finance and development.',
      icon: 'TrendingUp',
      accent: 'forest',
      strands: economicsStrands(g),
    },
    {
      key: 'literature',
      name: 'Literature',
      description: 'Genres, literary analysis, criticism and creative writing.',
      icon: 'BookMarked',
      accent: 'rose',
      strands: literatureStrands(g),
    },
    {
      key: 'music',
      name: 'Music',
      description: 'Theory, performance, African music, harmony and composition.',
      icon: 'Music',
      accent: 'violet',
      strands: musicStrands(g),
    },
    {
      key: 'fineart',
      name: 'Fine Art',
      description: 'Drawing, painting, design, craft and portfolio presentation.',
      icon: 'Brush',
      accent: 'orange',
      strands: fineArtStrands(g),
    },
    {
      key: 'theatre',
      name: 'Theatre and Film',
      description: 'Acting, playwriting, directing, film language and production.',
      icon: 'Drama',
      accent: 'rose',
      strands: theatreStrands(g),
    },
    {
      key: 'sports',
      name: 'Sports and Recreation',
      description: 'Fitness, athletics, sports science, leadership and careers.',
      icon: 'Trophy',
      accent: 'golden',
      strands: sportsStrands(g),
    },
    {
      key: 'automotive',
      name: 'Automotive Technology (TVET)',
      description: 'Engine systems, transmission, service and workshop enterprise.',
      icon: 'Car',
      accent: 'sky',
      strands: automotiveStrands(g),
    },
    {
      key: 'construction',
      name: 'Building and Construction (TVET)',
      description: 'Materials, concrete, masonry, plumbing, estimating and site supervision.',
      icon: 'Hammer',
      accent: 'amber',
      strands: constructionStrands(g),
    },
    {
      key: 'electrical',
      name: 'Electrical and Electronics Technology (TVET)',
      description: 'Safety, circuits, installation, machines, solar PV and maintenance.',
      icon: 'Zap',
      accent: 'golden',
      strands: electricalStrands(g),
    },
    {
      key: 'hospitality',
      name: 'Hospitality and Catering (TVET)',
      description: 'Food safety, cookery, menu planning, service and event catering.',
      icon: 'ChefHat',
      accent: 'orange',
      strands: hospitalityStrands(g),
    },
  ]
}
