/* Blueprints: Junior School (Grade 7–9). Sample content. */

import { ls, ss, st, type LessonSpec, type SubjectSpec } from '../curriculum-kit'

export function juniorBlueprints(g: 7 | 8 | 9): SubjectSpec[] {
  const algebraTopics: LessonSpec[] = [
    ls('Simplifying algebraic expressions', 'Simplify algebraic expressions by collecting like terms.', 'An algebraic expression uses letters to stand for numbers. Like terms have the same letters and can be added or subtracted together.', ['Identify like terms', 'Collect like terms to simplify', 'Substitute values into an expression'], { example: { prompt: 'Simplify 3a + 4b + 2a − b.', steps: ['Collect the a terms: 3a + 2a = 5a', 'Collect the b terms: 4b − b = 3b', 'Answer: 5a + 3b'] } }),
    ls('Solving linear equations', 'Solve linear equations in one unknown.', 'To solve an equation we keep it balanced by doing the same operation on both sides until the unknown stands alone.', ['Expand brackets if present', 'Collect unknowns on one side', 'Check the solution by substitution'], { tryIt: { question: 'Solve 2x + 3 = 11.', answer: 'x = 4' } }),
  ]
  if (g !== 7) {
    algebraTopics.push(ls('Solving linear inequalities', 'Solve and represent simple linear inequalities on a number line.', 'An inequality compares two expressions using <, >, ≤ or ≥. Solving it is similar to solving an equation, but the sign reverses when multiplying or dividing by a negative number.', ['Solve inequalities using inverse operations', 'Show the solution on a number line', 'Reverse the sign when multiplying by a negative number']))
  }

  const geometryTopics: LessonSpec[] = [
    ls('Angle properties of triangles and quadrilaterals', 'Use angle properties to find missing angles.', 'The angles of a triangle add up to 180°. The angles of a quadrilateral add up to 360°, and opposite angles of a parallelogram are equal.', ['Find a missing angle in a triangle', 'Use the sum of angles in a quadrilateral', 'Apply properties of parallelograms and trapeziums']),
  ]
  if (g >= 8) {
    geometryTopics.push(ls('Pythagoras theorem', 'Use Pythagoras theorem to find sides of right-angled triangles.', 'In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a² + b² = c².', ['Identify the hypotenuse', 'Apply a² + b² = c²', 'Solve a simple real-life problem using the theorem'], { tryIt: { question: 'A right triangle has legs 3 cm and 4 cm. How long is the hypotenuse?', answer: '5 cm' } }))
  }

  const measurementTopics: LessonSpec[] = [
    ls('Area of plane figures', 'Find the area of rectangles, triangles, parallelograms and circles.', 'Area is measured in square units. A triangle\'s area is ½ × base × height, and a circle\'s area is πr².', ['Find the area of a triangle', 'Find the area of a parallelogram', 'Find the area of a circle using π ≈ 3.14']),
    ls('Volume of cubes and cuboids', 'Calculate the volume of cubes and cuboids.', 'Volume is the amount of space an object occupies. For a cuboid, volume = length × breadth × height.', ['Use V = l × b × h for cuboids', 'Use V = s³ for cubes', 'Convert between cm³ and litres where 1 litre = 1000 cm³']),
  ]
  if (g === 9) {
    measurementTopics.push(ls('Volume of cylinders', 'Calculate the volume of a cylinder.', 'A cylinder has a circular base and a uniform height. Its volume is the area of the base multiplied by the height: V = πr²h.', ['Find the area of the circular base', 'Multiply the base area by the height', 'Give answers in cm³ or m³']))
  }

  return [
    {
      key: 'english',
      name: 'English',
      description: 'Listening, speaking, reading, grammar and writing for Junior School.',
      icon: 'BookOpen',
      accent: 'sky',
      strands: [
        st('Listening and Speaking', 'Active listening, discussion and presentation.', [
          ss('Listening and speaking skills', [
            ls('Active listening and note-taking', 'Listen actively and take useful notes.', 'Active listening means paying attention, asking questions and taking short notes of key points. Good notes help us remember and revise.', ['Listen for main ideas and examples', 'Write short notes using keywords', 'Ask clarifying questions']),
            ls('Debate and public speaking skills', 'Present ideas clearly and respectfully in a debate.', 'In a debate speakers give reasons and evidence for their point of view. We listen to the other side and respond politely.', ['State your point clearly', 'Support it with reasons and examples', 'Respect other speakers and follow time limits']),
          ]),
        ]),
        st('Reading and Comprehension', 'Reading for information and pleasure.', [
          ss('Reading strategies', [
            ls('Skimming and scanning for information', 'Use skimming and scanning to find information quickly.', 'Skimming means reading quickly to get the general idea. Scanning means looking for a specific detail such as a date or name.', ['Skim a passage to get the general idea', 'Scan for a specific word or number', 'Decide which strategy to use and when']),
            ls('Identifying the author\'s purpose and tone', 'Identify why an author writes and the tone used.', 'Authors write to inform, persuade or entertain. Tone is the author\'s attitude, shown through word choice.', ['Describe the author\'s purpose', 'Give words that show the tone', 'Explain how tone affects the reader']),
          ]),
        ]),
        st('Grammar in Use', 'Sentence structure and correct usage.', [
          ss('Sentence types and structure', [
            ls('Sentence types and structure', 'Identify simple, compound and complex sentences.', 'A simple sentence has one main clause. A compound sentence joins two main clauses, and a complex sentence has a main clause and a subordinate clause.', ['Identify the main clause', 'Join clauses using suitable conjunctions', 'Write one example of each sentence type']),
            ls('Concord and correct usage', 'Use subject–verb agreement correctly.', 'Concord means the subject and verb agree in number. A singular subject takes a singular verb and a plural subject takes a plural verb.', ['Match singular subjects with singular verbs', 'Match plural subjects with plural verbs', 'Correct faulty concord in sentences']),
          ]),
        ]),
        st('Writing', 'Functional and creative writing.', [
          ss('Functional and creative writing', [
            ls('Writing formal letters and emails', 'Write a formal letter or email using the correct layout.', 'A formal letter has the writer\'s address, date, recipient\'s address, salutation, subject, body, closing and signature. Formal emails follow a similar structure without addresses.', ['Use the correct formal layout', 'State the purpose in the opening paragraph', 'Close politely with your name']),
            ls('Creative writing: descriptive essays', 'Write a descriptive essay using vivid language.', 'A descriptive essay paints a picture with words. It uses sensory details and figurative language to help the reader imagine the scene.', ['Plan with a mind map of sensory details', 'Use similes, metaphors and vivid adjectives', 'Organise ideas into paragraphs']),
          ]),
        ]),
      ],
    },
    {
      key: 'kiswahili',
      name: 'Kiswahili / Kenya Sign Language',
      description: 'Ushawishi, ufahamu, sarufi na uandishi.',
      icon: 'Languages',
      accent: 'orange',
      strands: [
        st('Kusikiliza na Kuzungumza', 'Mawasiliano na ushawishi.', [
          ss('Mazungumzo na ushawishi', [
            ls('Ushawishi na mazungumzo', 'Kufikia mwisho wa somo, mwanafunzi aweze kushawishi kwa hoja zenye heshima.', 'Ushawishi ni kutoa hoja ili kumshawishi mwingine akubali maoni yako. Hoja nzuri huungwa mkono na mifano na ukweli.', ['Toa hoja kuu kwa uwazi', 'Tumia mifano na takwimu', 'Sikiliza maoni ya wengine kwa heshima']),
          ]),
        ]),
        st('Kusoma na Ufahamu', 'Ufahamu wa vifungu na vitabu.', [
          ss('Ufahamu', [
            ls('Ufahamu wa vifungu', 'Kufikia mwisho wa somo, mwanafunzi aweze kuelewa kifungu na kujibu maswali.', 'Ufahamu mzuri huhitaji kusoma kwa makini, kutafuta wazo kuu na kuelewa mtiririko wa mawazo.', ['Soma kifungu kwa utulivu', 'Tambua wazo kuu na mifano', 'Jibu maswali kwa sentensi kamili']),
            ls('Lugha ya picha na nahau', 'Kufikia mwisho wa somo, mwanafunzi aweze kueleza maana ya nahau na misemo.', 'Nahau ni misemo yenye maana isiyo ya moja kwa moja, kama "kula chumvi nyingi". Lugha ya picha hufanya maandishi yawe ya kupendeza.', ['Tambua nahau katika sentensi', 'Eleza maana ya nahau kwa Kiswahili', 'Tumia nahau katika sentensi zako']),
          ]),
        ]),
        st('Sarufi', 'Aina za maneno na mnyambuliko.', [
          ss('Aina za maneno', [
            ls('Aina za maneno', 'Kufikia mwisho wa somo, mwanafunzi aweze kutambua nomino, vivumishi, vitenzi na viwakilishi.', 'Maneno ya Kiswahili yamegawanywa katika makundi kama nomino, vivumishi, vitenzi, viwakilishi na viunganishi. Kila kundi lina kazi yake katika sentensi.', ['Tambua aina za maneno katika sentensi', 'Tumia vivumishi kufafanua nomino', 'Tumia viwakilishi kuepuka kurudia nomino']),
            ls('Mnyambuliko wa vitenzi', 'Kufikia mwisho wa somo, mwanafunzi aweze kunyambua vitenzi katika nyakati mbalimbali.', 'Mnyambuliko ni kubadilisha kitenzi ili kuonyesha wakati, mtendaji na hali ya tendo. Kwa mfano: nilisoma, ninasoma, nitasoma.', ['Badilisha kitenzi katika wakati uliopita', 'Badilisha kitenzi katika wakati unaoendelea', 'Badilisha kitenzi katika wakati ujao']),
          ]),
        ]),
        st('Kuandika', 'Insha na barua rasmi.', [
          ss('Insha na barua', [
            ls('Kuandika insha ya maelezo', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika insha ya maelezo yenye mpangilio.', 'Insha ya maelezo hueleza jambo, mtu, mahali au tukio kwa undani. Hutumia lugha ya picha kumsaidia msomaji kufikiria.', ['Panga mawazo kabla ya kuandika', 'Tumia lugha ya kuelezea na mifano', 'Hitimisha kwa muhtasari mfupi']),
            ls('Kuandika barua rasmi', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika barua rasmi kwa mpangilio sahihi.', 'Barua rasmi huandikwa kwa mtu wa ofisi au taasisi. Huwa na anwani, tarehe, anwani ya mpokeaji, salamu, kichwa cha habari, mwili na kufunga.', ['Andika anwani na tarehe', 'Weka kichwa cha habari', 'Maliza kwa "Wako mtiifu" na jina lako']),
          ]),
        ]),
      ],
    },
    {
      key: 'math',
      name: 'Mathematics',
      description: 'Numbers, algebra, measurement, geometry and data handling.',
      icon: 'Calculator',
      accent: 'forest',
      strands: [
        st('Numbers', 'Integers, fractions, percentages, ratio and proportion.', [
          ss('Integers and fractions', [
            ls('Operations with integers', 'Add, subtract, multiply and divide integers.', 'Integers include positive numbers, zero and negative numbers. A number line helps us add and subtract integers.', ['Order integers on a number line', 'Add and subtract positive and negative integers', 'Multiply and divide integers with the correct sign'], { tryIt: { question: 'What is −5 + 8?', answer: '3' } }),
            ls('Fractions, decimals and percentages', 'Convert between fractions, decimals and percentages and operate with them.', 'A percentage is a fraction out of 100. For example, 0.25 = 25% = 1/4. Converting between forms helps us compare and calculate.', ['Convert a fraction to a decimal and percentage', 'Find a percentage of a quantity', 'Add and subtract fractions with different denominators']),
          ]),
          ss('Rates, ratios and proportion', [
            ls('Ratio and proportion in everyday life', 'Share quantities in a given ratio and solve direct proportion problems.', 'A ratio compares quantities of the same kind. To share in a ratio, find the total number of parts and the value of one part.', ['Simplify ratios', 'Share a quantity in a given ratio', 'Solve direct proportion problems such as cost and quantity'], { example: { prompt: 'Share 600 shillings between two learners in the ratio 2:1.', steps: ['Total parts = 2 + 1 = 3', 'One part = 600 ÷ 3 = 200', 'Shares are 400 and 200 shillings'] } }),
          ]),
        ]),
        st('Algebra', 'Expressions, equations and inequalities.', [
          ss('Algebraic expressions and equations', algebraTopics),
        ]),
        st('Measurement', 'Area, surface area and volume.', [
          ss('Area and volume', measurementTopics),
        ]),
        st('Geometry', 'Angles, polygons and Pythagoras theorem.', [
          ss('Angles and polygons', geometryTopics),
        ]),
        st('Data Handling', 'Statistics and probability.', [
          ss('Data and chance', [
            ls('Reading and drawing graphs', 'Read and draw bar charts, line graphs and pie charts.', 'Graphs present data clearly. A bar chart compares categories, a line graph shows change over time and a pie chart shows parts of a whole.', ['Read values from a bar chart', 'Plot a simple line graph', 'Interpret a pie chart using angles or percentages']),
            ls('Simple probability', 'Calculate simple probability as a fraction, decimal or percentage.', 'Probability measures how likely an event is. For equally likely outcomes, probability = number of favourable outcomes ÷ total outcomes.', ['List outcomes of a simple experiment', 'Find probability of a single event', 'Express probability as a fraction and percentage'], { tryIt: { question: 'A fair coin is tossed once. What is the probability of getting a head?', answer: '1/2 or 50%' } }),
          ]),
        ]),
      ],
    },
    {
      key: 'intscience',
      name: 'Integrated Science',
      description: 'Living things, matter, energy and earth in an integrated approach.',
      icon: 'FlaskConical',
      accent: 'teal',
      strands: [
        st('Living Things and Their Environment', 'Cells, ecosystems and conservation.', [
          ss('Cells and organisation', [
            ls('Cell structure and functions', 'Describe the main parts of a cell and their functions.', 'The cell is the basic unit of life. A plant cell has a cell wall and chloroplasts, while an animal cell has no cell wall.', ['Name the main parts of a plant and an animal cell', 'State the function of the nucleus and cell membrane', 'Draw and label a simple plant cell']),
          ]),
          ss('Ecosystems', [
            ls('Food chains and food webs', 'Describe how energy flows through a food chain and food web.', 'A food chain shows how organisms feed on one another, starting with producers. A food web joins several food chains together.', ['Define producer, consumer and decomposer', 'Construct a food chain from organisms given', 'Explain what happens if one organism is removed']),
            ls('Conservation of the environment', 'Explain ways of conserving the environment.', 'Conservation means protecting natural resources. Planting trees, recycling and avoiding pollution help keep ecosystems healthy.', ['Define conservation', 'List three ways to conserve water and trees', 'Describe how pollution harms living things']),
          ]),
        ]),
        st('Matter', 'Mixtures, acids, bases and salts.', [
          ss('Mixtures and separation', [
            ls('Elements, compounds and mixtures', 'Distinguish between elements, compounds and mixtures.', 'An element is made of one kind of atom, a compound has two or more elements chemically joined, and a mixture contains substances not chemically joined.', ['Give examples of elements, compounds and mixtures', 'State two differences between compounds and mixtures', 'Classify everyday materials']),
            ls('Separating mixtures', 'Choose suitable methods to separate mixtures.', 'Mixtures can be separated using filtration, evaporation, decantation, magnetism or chromatography based on the properties of the components.', ['Choose a method to separate sand and water', 'Explain how to obtain salt from salt solution', 'Use a magnet to separate a mixture']),
          ]),
          ss('Acids, bases and salts', [
            ls('Common acids and bases at home', 'Identify common acids and bases and their everyday uses.', 'Acids taste sour and turn blue litmus red, while bases taste bitter and feel soapy. Many household items such as lemon juice and baking soda are acids or bases.', ['Give examples of household acids and bases', 'State the effect of acids and bases on litmus', 'Mention safety rules when handling acids and bases']),
          ]),
        ]),
        st('Energy and Forces', 'Forces, energy transfer and circuits.', [
          ss('Forces and motion', [
            ls('Measuring and describing force', 'Describe force and measure it using a spring balance.', 'A force is a push or a pull that can change the speed, direction or shape of an object. Force is measured in newtons (N).', ['Give examples of forces in daily life', 'Measure force with a spring balance', 'State the effect of friction on motion']),
          ]),
          ss('Energy and electricity', [
            ls('Forms of energy and transfer', 'Describe forms of energy and simple energy transfers.', 'Energy can be changed from one form to another. For example, a torch changes electrical energy into light energy.', ['Name forms of energy', 'Describe energy changes in a torch and a bicycle', 'Explain why energy is conserved']),
            ls('Electrical circuits', 'Build simple series and parallel circuits.', 'A simple circuit needs a cell, connecting wires and a bulb or buzzer. Components in series share one path, while parallel components are on separate branches.', ['Draw circuit symbols for a cell, bulb and switch', 'Build and test a simple series circuit', 'Explain why a bulb may fail to light in a circuit']),
          ]),
        ]),
        st('Earth and Space', 'Solar system, weather and water.', [
          ss('Solar system and the water cycle', [
            ls('The planets and the Sun', 'Describe the solar system and the position of planets.', 'The Sun is a star at the centre of the solar system. Eight planets revolve around it: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.', ['Name the eight planets in order from the Sun', 'Explain why the Sun appears larger than other stars', 'Describe one fact about Earth']),
            ls('The water cycle', 'Explain the water cycle and its importance.', 'Water moves continuously between the earth and the atmosphere through evaporation, condensation, precipitation and collection.', ['Define evaporation and condensation', 'Draw and label the water cycle', 'Explain how the water cycle supplies fresh water']),
          ]),
        ]),
      ],
    },
    {
      key: 'pretech',
      name: 'Pre-Technical Studies',
      description: 'Safety, materials, technical drawing and enterprise basics.',
      icon: 'Wrench',
      accent: 'amber',
      strands: [
        st('Safety at Work', 'Working safely with tools and materials.', [
          ss('Workshop safety', [
            ls('Hand tools and safe use', 'Use common hand tools safely and correctly.', 'Hand tools such as hammers, screwdrivers and saws make work easier. Each tool has a correct use, and we keep tools sharp, clean and stored safely.', ['Name five common hand tools', 'State the correct use of each tool', 'List safety rules for a workshop'], { tryIt: { question: 'Which tool is used to drive a screw?', answer: 'A screwdriver' } }),
            ls('Personal protective equipment', 'Identify and use personal protective equipment.', 'Personal protective equipment (PPE) protects us from injury. Examples include goggles, gloves, aprons, dust masks and safety boots.', ['Name four types of PPE', 'Match PPE to the task that needs it', 'Explain why long hair and loose clothing must be tied back']),
          ]),
        ]),
        st('Materials and Making', 'Choosing and working with materials.', [
          ss('Common materials', [
            ls('Choosing materials for a project', 'Select materials based on their properties.', 'Different materials have different properties such as strength, hardness and flexibility. We choose materials based on what the project needs.', ['Describe properties of wood, metal and plastic', 'Choose a suitable material for a given product', 'Explain why materials must be used economically']),
            ls('Measuring, marking and cutting', 'Measure, mark and cut materials accurately.', 'Accurate marking and cutting ensure parts fit together. We use a ruler, pencil, try square and measuring tape to mark out materials.', ['Measure accurately to the nearest millimetre', 'Mark straight lines with a try square', 'Cut safely and close to the marked line']),
          ]),
        ]),
        st('Drawing and Design', 'Communicating ideas through drawings.', [
          ss('Technical drawing basics', [
            ls('Sketching and simple orthographic drawing', 'Make neat freehand sketches and simple orthographic drawings.', 'Orthographic drawings show an object from different views, such as front, top and side. Line types like outlines and hidden lines make drawings clear.', ['Make a neat freehand sketch of a simple object', 'Draw the front and top views of an object', 'Use correct line types and labels']),
          ]),
        ]),
        st('Enterprise Basics', 'Needs, resources and simple accounts.', [
          ss('Business and simple accounts', [
            ls('Needs, wants and resources', 'Distinguish needs from wants and identify resources.', 'Needs are things we must have to live, such as food and shelter. Wants are things we would like but can live without. Resources are the things we use to satisfy them.', ['Give examples of needs and wants', 'Explain why we should prioritise needs', 'Identify resources available in your community']),
            ls('Simple income and expenditure', 'Keep a simple record of income and expenditure.', 'Income is money received and expenditure is money spent. Keeping records helps us know whether we are spending within our means.', ['Define income and expenditure', 'Record simple transactions in a table', 'Work out a balance for a short period']),
          ]),
        ]),
      ],
    },
    {
      key: 'social',
      name: 'Social Studies',
      description: 'Governance, maps, economy and global awareness.',
      icon: 'Globe2',
      accent: 'violet',
      strands: [
        st('Kenyan Society and Governance', 'Citizenship, constitution and devolution.', [
          ss('Citizenship and governance', [
            ls('The Constitution and the rule of law', 'Explain the importance of the Constitution and the rule of law.', 'The Constitution of Kenya is the supreme law of the country. It sets out how government works and protects the rights of every Kenyan.', ['Define the constitution and the rule of law', 'List three rights in the Bill of Rights', 'Explain why leaders must obey the law']),
            ls('Devolution and county government', 'Describe how county governments work and serve citizens.', 'Devolution is the transfer of some powers and resources from the national government to 47 county governments. Counties provide services such as water and health care closer to the people.', ['Explain what devolution means', 'Name the elected leaders in a county', 'Describe two county services and how they are funded']),
          ]),
        ]),
        st('People and Places', 'Map skills and physical features.', [
          ss('Map skills', [
            ls('Reading maps, scale and direction', 'Use maps, scales and directions to find places.', 'A map is a drawing of a place as seen from above. We use grids, scales and compass directions to read maps accurately.', ['Use the eight points of a compass', 'Measure distance using a linear scale', 'Find places using grid references']),
            ls('Physical features of Kenya and East Africa', 'Locate major physical features of Kenya and East Africa.', 'Kenya has highlands, Rift Valley, rivers, lakes and coastal plains. These features influence climate, farming and settlement.', ['Locate Mount Kenya, the Rift Valley and Lake Victoria on a map', 'Explain how relief affects rainfall', 'Describe how lakes and rivers are used']),
          ]),
        ]),
        st('Resources and Economy', 'Economic activities in Kenya.', [
          ss('Economic activities', [
            ls('Agriculture, industry and trade in Kenya', 'Describe the main economic activities in Kenya.', 'Agriculture employs many Kenyans, while industries process raw materials and trade sells goods and services. Tourism and transport also earn income for the country.', ['List three cash crops grown in Kenya', 'Explain the difference between a factory and a service industry', 'Describe how trade earns income for the country']),
          ]),
        ]),
        st('Citizenship and Global Awareness', 'Kenya in the world.', [
          ss('Kenya and the world', [
            ls('Kenya in regional and international bodies', 'Explain Kenya\'s role in regional and international organisations.', 'Kenya is a member of organisations such as the East African Community, the African Union and the United Nations. Member states work together on peace, trade and development.', ['Name three international organisations Kenya belongs to', 'State one benefit of regional cooperation', 'Describe how Kenya contributes to regional peace']),
          ]),
        ]),
      ],
    },
    {
      key: 'creative',
      name: 'Creative Arts and Sports',
      description: 'Visual arts, music, sports and performance.',
      icon: 'Palette',
      accent: 'rose',
      strands: [
        st('Art and Craft', 'Visual arts and functional craft.', [
          ss('Visual arts', [
            ls('Drawing and painting techniques', 'Apply shading and colour techniques in drawing and painting.', 'Shading shows light and shadow on objects. Blending colours creates new shades and makes paintings look lively.', ['Use cross-hatching or stippling for shading', 'Mix colours to make new tones', 'Keep a clean and organised workspace']),
            ls('Designing functional craft items', 'Design and make a functional craft item.', 'Designing means planning how an item will look and work. We consider the user, materials, safety and cost before making it.', ['Draw a labelled design of your item', 'Choose materials based on their properties', 'Evaluate your finished item']),
          ]),
        ]),
        st('Music', 'Performance and theory.', [
          ss('Performance and theory', [
            ls('Singing parts and rhythm', 'Sing two-part songs while keeping rhythm.', 'Part singing means singing different melodies that sound good together. Listening to each other helps keep the parts in harmony.', ['Sing the melody of a song confidently', 'Keep a steady beat while singing', 'Hold your part while others sing another part']),
          ]),
        ]),
        st('Sports and Athletics', 'Athletics and team games.', [
          ss('Athletics and games', [
            ls('Track events: sprinting and relay basics', 'Demonstrate sprint starts and a relay changeover.', 'Sprinting uses a crouch start and strong leg drive. In a relay, the baton is passed within the exchange zone.', ['Practise a crouch start on "set" and "go"', 'Accelerate smoothly for the first steps', 'Pass the baton correctly within the zone']),
            ls('Team games and fair play', 'Apply skills and fair play in a team game.', 'Team games need passing, spacing and communication. Fair play means following rules, respecting the referee and opponents.', ['Pass accurately under pressure', 'Find space to receive a pass', 'Follow rules and encourage teammates']),
          ]),
        ]),
        st('Drama and Performance', 'Theatre basics.', [
          ss('Theatre basics', [
            ls('Improvisation and role play', 'Perform an improvised scene with a clear character.', 'Improvisation means acting without a written script. Actors stay in character and build scenes together.', ['Stay in character', 'React to your partner', 'Use voice and movement clearly']),
          ]),
        ]),
      ],
    },
    {
      key: 'agrinut',
      name: 'Agriculture and Nutrition',
      description: 'Crop production, livestock and healthy eating.',
      icon: 'Sprout',
      accent: 'amber',
      strands: [
        st('Crop Production', 'Growing and harvesting crops.', [
          ss('Growing crops', [
            ls('Soil preparation and planting', 'Prepare soil and plant a crop correctly.', 'Good soil preparation makes it easy for roots to grow and water to enter. Planting at the right spacing gives plants room and reduces competition.', ['Identify tools for soil preparation', 'Describe steps in preparing a seedbed', 'Plant seeds at the recommended spacing']),
            ls('Crop care and harvesting', 'Care for crops and harvest them at the right time.', 'Crops need watering, weeding, pest control and fertiliser. Harvesting at the right stage gives good quality produce.', ['Explain why we weed crops', 'Identify two crop pests and how to control them', 'Harvest maize or beans at the right stage']),
          ]),
        ]),
        st('Livestock Production', 'Feeding and housing livestock.', [
          ss('Keeping livestock', [
            ls('Feeding and housing livestock', 'Describe housing and feeding of a common livestock animal.', 'Livestock need clean housing, clean water and balanced feed. Housing protects animals from rain, thieves and predators.', ['Draw and label a simple animal house', 'Name two feeds for cattle or goats', 'Explain why clean water is important for animals']),
          ]),
        ]),
        st('Nutrition', 'Food, nutrients and healthy eating.', [
          ss('Food and health', [
            ls('Nutrients, meals and healthy eating', 'Plan balanced meals using knowledge of nutrients.', 'Carbohydrates provide energy, proteins build the body and vitamins, minerals and fibre protect health. A balanced diet includes all in the right proportions.', ['Classify foods into nutrient groups', 'Plan a day\'s balanced meals', 'Explain the effects of eating too much sugar or salt']),
            ls('Food hygiene and preservation', 'Handle and preserve food safely.', 'Food spoils when kept in warm, moist conditions. Drying, salting, refrigeration and proper cooking help preserve food and prevent illness.', ['Wash hands and utensils before cooking', 'Keep cooked food covered', 'Describe drying and refrigeration as preservation methods']),
          ]),
        ]),
      ],
    },
    {
      key: 'religious',
      name: 'Religious Education',
      description: 'Values, integrity, inclusion and faith in daily life.',
      icon: 'HeartHandshake',
      accent: 'amber',
      strands: [
        st('Values and Living', 'Decision making and character.', [
          ss('Values and decision making', [
            ls('Values, integrity and decision making', 'Apply values and integrity when making decisions.', 'Values are beliefs that guide how we behave. Integrity means acting honestly and consistently, even under pressure.', ['Identify personal values', 'Describe a situation where honesty is tested', 'Explain how to make a responsible decision']),
            ls('Respect and inclusion', 'Promote respect and inclusion of all people.', 'Every person deserves respect regardless of ability, gender, culture or religion. Inclusion means making sure nobody is left out.', ['Define inclusion and fairness', 'Give examples of inclusive behaviour at school', 'Challenge bullying and discrimination safely']),
          ]),
        ]),
        st('Faith and Practice', 'Teachings and practices of faith.', [
          ss('Religious teachings and practices', [
            ls('Religious teachings and practices', 'Describe how religious teachings guide daily living.', 'Different faith traditions teach values such as compassion, forgiveness and service to others. People practise their faith through prayer, worship and acts of kindness.', ['Name one teaching from a religious tradition', 'Describe how the teaching is practised daily', 'Explain how faith promotes peace in the community']),
          ]),
        ]),
      ],
    },
  ]
}
