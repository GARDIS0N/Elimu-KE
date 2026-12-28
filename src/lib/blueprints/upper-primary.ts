/* Blueprints: Upper Primary (Grade 4–6). Sample content. */

import { ls, ss, st, type SubjectSpec } from '../curriculum-kit'

export function upperPrimaryBlueprints(gradeNum: 4 | 5 | 6): SubjectSpec[] {
  const max = gradeNum === 4 ? 10000 : gradeNum === 5 ? 100000 : 1000000
  return [
    {
      key: 'english',
      name: 'English',
      description: 'Communication skills, comprehension, grammar and composition.',
      icon: 'BookOpen',
      accent: 'sky',
      strands: [
        st('Listening and Speaking', 'Effective speaking and listening.', [
          ss('Conversations and presentations', [
            ls('Taking turns in a conversation', 'Listen and take turns in a conversation politely.', 'In a good conversation we listen without interrupting and respond to what was said. This shows respect and helps us understand each other.', ['Listen without interrupting', 'Ask follow-up questions', 'Respond politely to different opinions']),
            ls('Giving a short oral presentation', 'Plan and deliver a short oral presentation clearly.', 'A presentation has a beginning, middle and end. Speaking clearly and making eye contact helps the audience follow our ideas.', ['Plan three main points', 'Speak clearly and loudly enough', 'Use polite body language and eye contact']),
          ]),
        ]),
        st('Reading', 'Read and understand different texts.', [
          ss('Comprehension strategies', [
            ls('Finding the main idea in a passage', 'Identify the main idea and supporting details in a paragraph.', 'The main idea is what a paragraph is mostly about. Supporting details explain or give examples of the main idea.', ['Ask "what is this mostly about?"', 'Find the sentence that gives the main idea', 'List details that support the main idea']),
            ls('Using context clues for new words', 'Work out the meaning of new words from context.', 'We can guess the meaning of an unfamiliar word by reading the words around it. The context often gives clues to the meaning.', ['Read the whole sentence', 'Look for clues in the words before and after', 'Check your guess with a dictionary']),
          ]),
        ]),
        st('Grammar in Use', 'Using correct grammar in speech and writing.', [
          ss('Parts of speech', [
            ls('Nouns, pronouns and verbs in sentences', 'Identify and use nouns, pronouns and verbs correctly.', 'Nouns name people, places or things. Pronouns take the place of nouns and verbs show action or state.', ['Identify nouns in sentences', 'Replace nouns with pronouns correctly', 'Find verbs in sentences'], { tryIt: { question: 'Underline the verb: "Amina reads a book."', answer: 'reads' } }),
          ]),
          ss('Tenses', [
            ls('Using the present and past simple tense', 'Use present and past simple tenses correctly in sentences.', 'The present simple tells us what happens regularly; the past simple tells us what already happened with verbs ending in -ed or irregular forms.', ['Form the present simple for he, she and it', 'Form the past simple of regular verbs', 'Use irregular past forms such as "went" and "saw"']),
          ]),
        ]),
        st('Writing', 'Writing clear sentences and paragraphs.', [
          ss('Composition writing', [
            ls('Writing a guided composition', 'Write a short composition of about 60–80 words.', 'A composition has a title, a beginning, a middle and an end. We plan our ideas before writing and check our spelling afterwards.', ['Write a title for your composition', 'Organise ideas into three paragraphs', 'Check capital letters, full stops and spelling']),
            ls('Writing a friendly letter', 'Write a short friendly letter with correct layout.', 'A friendly letter has an address, date, greeting, body, closing and signature. It is written to family or friends.', ['Include the writer\'s address and date', 'Use a friendly greeting', 'Close the letter and sign your name']),
          ]),
        ]),
      ],
    },
    {
      key: 'kiswahili',
      name: 'Kiswahili / Kenya Sign Language',
      description: 'Kusikiliza, kusoma, sarufi na kuandika kwa Kiswahili.',
      icon: 'Languages',
      accent: 'orange',
      strands: [
        st('Kusikiliza na Kuzungumza', 'Mazungumzo yenye heshima.', [
          ss('Mazungumzo', [
            ls('Kujadili mada kwa heshima', 'Kufikia mwisho wa somo, mwanafunzi aweze kujadili mada kwa heshima.', 'Katika mazungumzo mwanafunzi huzungumza mmoja baada ya mwingine na kutii maoni ya wengine. Hii husaidia kujenga heshima na uelewa.', ['Sikiliza mtu anayezungumza bila kumkatiza', 'Toa maoni yako kwa heshima', 'Kubali maoni mbadala']),
          ]),
        ]),
        st('Kusoma na Ufahamu', 'Kusoma na kuelewa maandishi.', [
          ss('Ufahamu wa maandishi', [
            ls('Kupata wazo kuu la kifungu', 'Kufikia mwisho wa somo, mwanafunzi aweze kupata wazo kuu la kifungu.', 'Wazo kuu ni jawabu la swali "kifungu hiki kinazungumzia nini?" Mabao yanayounga mkono hutolewa kwa mifano.', ['Soma kifungu mara mbili', 'Tafuta sentensi inayotoa wazo kuu', 'Orodhesha mifano inayounga mkono wazo kuu']),
            ls('Kutumia kamusi', 'Kufikia mwisho wa somo, mwanafunzi aweze kutumia kamusi ya Kiswahili.', 'Kamusi hutusaidia kupata maana ya maneno mapya. Maneno hupangwa kwa mpangilio wa herufi za alfabeti.', ['Tafuta neno kwa kufuata alfabeti', 'Soma maana na mifano ya matumizi', 'Tumia neno jipya katika sentensi']),
          ]),
        ]),
        st('Sarufi', 'Nomino, vitenzi na nyakati.', [
          ss('Nomino na vitenzi', [
            ls('Nomino na ngeli zake', 'Kufikia mwisho wa somo, mwanafunzi aweze kutambua nomino na ngeli zake.', 'Nomino ni maneno yanayotaja watu, vitu, mahali au dhana. Kiswahili huweka nomino katika ngeli kulingana na magari yake ya upatanishi.', ['Tambua nomino katika sentensi', 'Onyesha ngeli ya nomino kama mtu/miti, kitu/vitu', 'Tumia kiwakilishi sahihi cha ngeli']),
            ls('Vitenzi na nyakati', 'Kufikia mwisho wa somo, mwanafunzi aweze kutambua nyakati katika vitenzi.', 'Kitenzi huonyesha tendo au hali. Wakati huonyeshwa kwa viambishi kama -li- (uliopita), -na- (unaendelea) na -ta- (utakaokuja).', ['Tambua kitenzi katika sentensi', 'Tumia nyakati: alicheza, anacheza, atacheza', 'Andika sentensi tatu kwa nyakati tatu']),
          ]),
        ]),
        st('Kuandika', 'Insha na barua.', [
          ss('Insha na barua', [
            ls('Kuandika insha fupi', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika insha fupi yenye mtiririko.', 'Insha nzuri huwa na kichwa, utangulizi, mwili na hitimisho. Tunaanza kwa kupanga mawazo kisha kuandika.', ['Andika kichwa cha insha', 'Panga mawazo katika aya', 'Sahihisha herufi kubwa, alama za uakifishaji na tahajia']),
            ls('Kuandika barua ya kirafiki', 'Kufikia mwisho wa somo, mwanafunzi aweze kuandika barua ya kirafiki.', 'Barua ya kirafiki huandikwa kwa rafiki au ndugu. Huwa na anwani, tarehe, salamu, mwili wa barua na kufunga.', ['Andika anwani na tarehe', 'Anza kwa salamu kama "Habari yako?"', 'Maliza kwa salamu na jina lako']),
          ]),
        ]),
      ],
    },
    {
      key: 'math',
      name: 'Mathematics',
      description: 'Numbers, algebra, measurement and geometry.',
      icon: 'Calculator',
      accent: 'forest',
      strands: [
        st('Numbers', 'Whole numbers, operations and fractions.', [
          ss('Whole numbers', [
            ls(`Place value up to ${max.toLocaleString('en-KE')}`, `Identify the place value of digits in numbers up to ${max.toLocaleString('en-KE')}.`, 'Each digit in a number has a value depending on its position. From right to left the places are ones, tens, hundreds, thousands and beyond.', [`Read and write numbers up to ${max.toLocaleString('en-KE')}`, 'State the place value of each digit', 'Round numbers to the nearest ten, hundred and thousand'], { tryIt: { question: 'What is the place value of 7 in 4,782?', answer: 'Hundreds' } }),
            ls('Multiplication and division', 'Multiply and divide whole numbers using standard methods.', 'Multiplication is repeated addition and division is sharing or grouping equally. Knowing multiplication tables helps us calculate quickly.', ['Multiply a 3-digit number by a 2-digit number', 'Divide numbers using long division', 'Solve word problems involving multiplication and division'], { example: { prompt: 'Divide 96 by 4.', steps: ['4 goes into 9 two times (8), remainder 1.', 'Bring down 6 to make 16.', '4 goes into 16 four times. Answer: 24'] } }),
          ]),
          ss('Fractions', [
            ls('Comparing and adding fractions', 'Compare fractions and add fractions with the same denominator.', 'A fraction has a numerator (top) and denominator (bottom). When denominators are the same, we add the numerators only.', ['Compare fractions using diagrams', 'Add fractions with the same denominator', 'Subtract fractions with the same denominator'], { tryIt: { question: 'What is 2/5 + 1/5?', answer: '3/5' } }),
          ]),
        ]),
        st('Algebra', 'Patterns and simple equations.', [
          ss('Patterns and equations', [
            ls('Number patterns', 'Find the rule in a number pattern and continue it.', 'A number pattern follows a rule, such as adding 3 each time. Finding the rule helps us predict the next terms.', ['Identify the rule in a pattern', 'Continue a pattern for three more terms', 'Write the rule using words or a letter']),
            ls('Simple equations', 'Solve simple linear equations in one unknown.', 'An equation states that two expressions are equal. To solve it we do the same operation on both sides to leave the unknown alone.', ['Use a letter for the unknown', 'Perform the same operation on both sides', 'Check the answer by substitution'], { example: { prompt: 'Solve x + 7 = 15.', steps: ['Subtract 7 from both sides.', 'x = 15 − 7', 'x = 8. Check: 8 + 7 = 15'] } }),
          ]),
        ]),
        st('Measurement', 'Perimeter, area, money and time.', [
          ss('Length, perimeter and area', [
            ls('Perimeter of rectangles', 'Find the perimeter of rectangles and squares.', 'Perimeter is the distance around a shape. For a rectangle, add twice the length to twice the width.', ['Identify length and width of a rectangle', 'Use the formula P = 2(l + w)', 'Find the perimeter of squares using P = 4s']),
            ls('Area of rectangles', 'Find the area of rectangles and squares in square units.', 'Area is the space covered by a flat shape. For a rectangle, area = length × width.', ['Measure length and width', 'Multiply length by width', 'Write the answer in square centimetres or metres']),
          ]),
          ss('Money and time', [
            ls('Budgeting and change', 'Work out totals and change in Kenyan shillings.', 'A budget is a plan for money. Working out totals and change helps us spend wisely and check our change in the shop.', ['Add the cost of several items', 'Subtract total from the amount paid to get change', 'Make a simple shopping budget']),
            ls('Time in 12-hour and 24-hour clocks', 'Read and convert time between 12-hour and 24-hour systems.', 'The 24-hour clock uses four digits, such as 14:30. From 1 p.m. onwards we add 12 to the hour to convert 12-hour time to 24-hour time.', ['Convert a.m. and p.m. times to 24-hour time', 'Convert 24-hour time to a.m. or p.m.', 'Work out time intervals in hours and minutes']),
          ]),
        ]),
        st('Geometry', 'Lines, angles and shapes.', [
          ss('Lines and angles', [
            ls('Measuring angles', 'Identify angles and measure them with a protractor.', 'An angle is the amount of turn between two lines that meet. Angles are measured in degrees using a protractor.', ['Name right, acute and obtuse angles', 'Measure an angle with a protractor', 'Draw an angle of a given size']),
            ls('Triangles and quadrilaterals', 'Identify and describe types of triangles and quadrilaterals.', 'Triangles have three sides and three angles. Quadrilaterals have four sides: rectangles, squares, parallelograms and trapeziums.', ['Classify triangles by sides and angles', 'Name quadrilaterals and their properties', 'Find the missing angle in a triangle using 180°']),
          ]),
        ]),
      ],
    },
    {
      key: 'science',
      name: 'Science and Technology',
      description: 'Living things, matter, energy, earth and space, and technology.',
      icon: 'FlaskConical',
      accent: 'teal',
      strands: [
        st('Living Things', 'Plants, animals and their importance.', [
          ss('Plants', [
            ls('Parts of a plant and their functions', 'Name the parts of a plant and state their functions.', 'Roots take in water and minerals, the stem supports the plant and carries water, and leaves make food using sunlight.', ['Name the parts of a flowering plant', 'State the function of roots, stem and leaves', 'Explain that leaves make food for the plant']),
          ]),
          ss('Animals', [
            ls('Classifying animals', 'Group animals into mammals, birds, reptiles, fish and insects.', 'Animals are classified by their body coverings and how they reproduce. Mammals have hair and feed their young on milk.', ['Give examples of mammals, birds, fish and insects', 'Identify body coverings of different animals', 'Sort animals into groups using a table']),
          ]),
        ]),
        st('Matter', 'States of matter and changes.', [
          ss('States of matter', [
            ls('Solids, liquids and gases', 'Describe properties of solids, liquids and gases.', 'A solid has a fixed shape and volume. A liquid has fixed volume but takes the shape of its container. A gas spreads out to fill its container.', ['Give examples of solids, liquids and gases', 'Describe the shape and volume of each state', 'Explain why gases spread out'], { tryIt: { question: 'Is steam a solid, liquid or gas?', answer: 'Gas' } }),
            ls('Changes of state', 'Explain melting, freezing, evaporation and condensation.', 'When matter is heated or cooled it can change state. Ice melts to water when heated and water freezes to ice when cooled.', ['Describe melting and freezing', 'Describe evaporation and condensation', 'Give an example of each change from daily life']),
          ]),
        ]),
        st('Energy and Forces', 'Energy around us and simple machines.', [
          ss('Energy in our daily lives', [
            ls('Forms and sources of energy', 'Identify forms of energy and their sources.', 'We use energy to cook, move, light homes and grow food. The sun, wind, water and fuels are common sources of energy.', ['Name forms of energy such as heat, light and sound', 'Match energy forms to their sources', 'Suggest ways to use energy carefully']),
          ]),
          ss('Simple machines', [
            ls('Simple machines around us', 'Identify levers, pulleys and inclined planes at home and school.', 'Simple machines make work easier. A lever helps us lift loads, a pulley helps us lift things upwards and an inclined plane helps us move loads up a slope.', ['Give an example of a lever used at home', 'Explain how a pulley makes lifting easier', 'Identify an inclined plane in daily life']),
          ]),
        ]),
        st('Earth and Space', 'Water cycle and weather.', [
          ss('Weather and water', [
            ls('The water cycle', 'Describe the water cycle using a diagram.', 'The sun heats water in rivers, lakes and the sea, causing evaporation. Water vapour rises, cools and condenses into clouds, then falls as rain.', ['Name the main stages of the water cycle', 'Draw and label a simple water cycle diagram', 'Explain why the water cycle matters for life']),
            ls('Weather records and seasons', 'Record weather and describe wet and dry seasons.', 'We record weather each day using a chart of rainfall, temperature and cloud cover. Kenya has wet and dry seasons in different regions.', ['Keep a weekly weather chart', 'Describe the rainy and dry seasons', 'Explain how weather affects farming']),
          ]),
        ]),
        st('Technology', 'Using technology safely.', [
          ss('Digital awareness', [
            ls('Using digital devices safely', 'State safety rules for using digital devices.', 'Digital devices such as phones and computers help us learn and communicate. We keep safe by protecting personal information and using devices with permission.', ['Keep personal details private', 'Tell an adult about something scary online', 'Use devices with permission and for limited time']),
          ]),
        ]),
      ],
    },
    {
      key: 'agriculture',
      name: 'Agriculture',
      description: 'Soils, crops, farm animals and gardening.',
      icon: 'Sprout',
      accent: 'amber',
      strands: [
        st('Soil and Crops', 'Growing healthy crops.', [
          ss('Soils and planting', [
            ls('Types of soil and their uses', 'Identify loam, clay and sandy soils and their uses.', 'Loam soil is best for most crops because it holds water and air well. Clay soil holds a lot of water while sandy soil drains quickly.', ['Identify soil types by feel and appearance', 'State which soil is best for most crops', 'Explain why we add manure to garden soil']),
            ls('Planting and caring for crops', 'Plant seeds and care for them until harvest.', 'Seeds need the right depth, water, sunlight and air to germinate. Weeding, watering and adding manure help crops grow well.', ['Prepare a seedbed', 'Plant seeds at the right spacing', 'Water and weed the crop regularly']),
          ]),
        ]),
        st('Farm Animals', 'Caring for domestic animals.', [
          ss('Keeping animals', [
            ls('Needs of farm animals', 'State the needs of farm animals and how to provide them.', 'Farm animals need food, clean water, shelter, space and health care. Good care leads to healthy animals and more produce.', ['List the needs of farm animals', 'Describe a simple animal house', 'Make a feeding plan for one animal']),
            ls('Poultry keeping basics', 'Describe basic care for chickens.', 'Chickens need a clean, warm house, clean water, balanced feed and protection from predators. We collect eggs daily and keep records.', ['Describe a simple poultry house', 'List feeds for chickens', 'Explain how to keep eggs clean and safe']),
          ]),
        ]),
        st('Gardening', 'Starting a kitchen garden.', [
          ss('Kitchen garden', [
            ls('Starting a kitchen garden', 'Plan and start a small kitchen garden at school or home.', 'A kitchen garden grows vegetables for the family or school. It needs a sunny place, good soil, water and regular care.', ['Choose vegetables suitable for the area', 'Prepare beds and plant seeds', 'Water, mulch and keep a growth record']),
          ]),
        ]),
      ],
    },
    {
      key: 'social',
      name: 'Social Studies',
      description: 'Community, heritage, resources and citizenship.',
      icon: 'Globe2',
      accent: 'violet',
      strands: [
        st('Community and County', 'Our county and its services.', [
          ss('My county', [
            ls('Our county and its people', 'Identify your county and describe its people and main activities.', 'Kenya has 47 counties. Each county has its own government, resources and people with different occupations.', ['Name your county', 'Describe two economic activities in your county', 'Name the county headquarters']),
            ls('Services in our county', 'Identify services provided in the county.', 'Counties provide services such as water, health centres, schools, roads and waste collection. These services are paid for using public money.', ['List three services in your county', 'Explain why keeping the environment clean is a service', 'Describe how a health centre helps the community']),
          ]),
        ]),
        st('Kenyan Heritage', 'People, cultures and national symbols.', [
          ss('People and cultures', [
            ls('Communities of Kenya', 'Describe some communities in Kenya and their ways of life.', 'Kenya is home to many communities with different languages, foods, music and dress. Respecting each community\'s culture unites us as one nation.', ['Name at least three Kenyan communities', 'Describe one cultural practice of a community', 'Explain why we should respect different cultures']),
            ls('National symbols and holidays', 'Identify national symbols and explain what they stand for.', 'The national flag, coat of arms and national anthem are symbols of Kenya. National holidays remind us of important events in our history.', ['Name the colours of the national flag and what they mean', 'Identify the coat of arms and the national anthem', 'Name three national holidays and why they are celebrated']),
          ]),
        ]),
        st('Resources and Economy', 'Using our resources wisely.', [
          ss('Resources in our area', [
            ls('Using resources wisely', 'Identify resources in the area and suggest ways to use them wisely.', 'Resources include land, water, forests, minerals and human skills. Using them wisely means avoiding waste and protecting them for future generations.', ['Name natural and human resources in your area', 'Give examples of wasting resources', 'Suggest ways to use water and trees wisely']),
          ]),
        ]),
        st('Citizenship', 'Rights and responsibilities.', [
          ss('Rights and responsibilities', [
            ls('Rights and duties of learners', 'State the rights and responsibilities of a learner.', 'Every learner has the right to education, safety and respect. In return, learners have responsibilities such as attending school, respecting others and caring for school property.', ['State three rights of a learner', 'State three responsibilities of a learner', 'Describe how to resolve a disagreement peacefully']),
          ]),
        ]),
      ],
    },
    {
      key: 'creative',
      name: 'Creative Arts',
      description: 'Art and craft, music and drama.',
      icon: 'Palette',
      accent: 'rose',
      strands: [
        st('Art and Craft', 'Drawing, painting and making things.', [
          ss('Drawing and craft', [
            ls('Drawing from observation', 'Draw an object from observation using lines and shading.', 'Drawing from observation means looking carefully at an object and drawing what we see. Light and shadow help the object look real.', ['Look at the object before drawing', 'Draw its outline lightly first', 'Add shading to show light and dark areas']),
            ls('Craft from local materials', 'Make a useful craft item from local materials.', 'We can make baskets, mats, toys and ornaments using clay, sisal, paper or plastic bottles. Safety comes first when using tools.', ['Collect safe local materials', 'Plan your craft item with a sketch', 'Join materials firmly and neatly']),
          ]),
        ]),
        st('Music', 'Singing and instruments.', [
          ss('Singing and instruments', [
            ls('Singing in tune and rhythm', 'Sing a song in tune while keeping a steady beat.', 'Singing in tune means producing the right pitches. A steady beat holds the group together.', ['Sing the national anthem correctly', 'Keep a steady beat with claps or shakers', 'Sing with clear pronunciation']),
            ls('Making simple instruments', 'Make and play a simple percussion instrument.', 'Shakers, drums and tambourines can be made from local materials. Each instrument has its own sound and playing technique.', ['Make a shaker using a bottle and dry seeds', 'Play a simple rhythm pattern', 'Care for and store instruments well']),
          ]),
        ]),
        st('Drama', 'Storytelling and performance.', [
          ss('Storytelling and drama', [
            ls('Storytelling and role play', 'Tell a story and act out a scene from it.', 'Drama uses voice, movement and expression to tell a story. Role play helps us imagine other people\'s experiences.', ['Tell a story with clear voice and expression', 'Take on a character in a group play', 'Use movement and gestures to show feelings']),
          ]),
        ]),
      ],
    },
    {
      key: 'religious',
      name: 'Religious Education',
      description: 'Values, integrity, respect and living together.',
      icon: 'HeartHandshake',
      accent: 'amber',
      strands: [
        st('Values and Living Together', 'Values that build character.', [
          ss('Integrity and responsibility', [
            ls('Integrity and responsibility', 'Explain what integrity and responsibility mean and show them in daily life.', 'Integrity means doing the right thing even when no one is watching. Responsibility means owning our actions and duties.', ['Define integrity and responsibility', 'Give examples of honest behaviour at school', 'Take responsibility for your class duties']),
            ls('Respect for diversity', 'Show respect and fairness to people of different backgrounds.', 'Kenya is rich in cultures, languages and beliefs. Respecting differences and treating everyone fairly builds peace.', ['Explain why everyone deserves respect', 'Describe one way to include a new classmate', 'List ways of solving disagreement peacefully']),
          ]),
        ]),
        st('Faith and Practice', 'Stories and teachings of faith.', [
          ss('Stories of faith and values', [
            ls('Stories of faith and values', 'Draw lessons from stories about faith and good living.', 'Stories in different religious traditions teach values such as compassion, patience, forgiveness and service to others.', ['Retell a story that teaches a value', 'Identify the lesson of the story', 'Apply the lesson to a situation at school']),
          ]),
        ]),
      ],
    },
  ]
}
